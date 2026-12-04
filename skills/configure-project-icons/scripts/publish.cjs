const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { parseEnv } = require('node:util');

function uploadClient(config) {
  const env = config.credentialEnvFile
    ? parseEnv(fs.readFileSync(config.credentialEnvFile, 'utf8'))
    : process.env;
  if (!env.OSS_ACCESS_KEY_ID || !env.OSS_ACCESS_KEY_SECRET) {
    throw new Error('所选配置缺少 OSS 上传凭证');
  }
  const OSS = require(require.resolve('ali-oss', { paths: [config.sdkRoot] }));
  return new OSS({
    bucket: config.bucket,
    region: config.region,
    secure: true,
    accessKeyId: env.OSS_ACCESS_KEY_ID,
    accessKeySecret: env.OSS_ACCESS_KEY_SECRET,
    stsToken: env.OSS_SECURITY_TOKEN || env.OSS_STS_TOKEN,
    timeout: 20000,
  });
}

async function comparePublic(url, bytes) {
  const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(20000) });
  if (res.status === 404) return 'missing';
  if (res.status !== 200) throw new Error('公开回读失败，HTTP ' + res.status);
  const length = res.headers.get('content-length');
  if (length !== null && Number(length) !== bytes.length) {
    await res.body?.cancel();
    return 'different';
  }
  return bytes.equals(Buffer.from(await res.arrayBuffer())) ? 'match' : 'different';
}

async function publish(config, slug, bytes, makeClient = uploadClient) {
  if (![config.region, config.bucket, config.prefix, slug].every(value => typeof value === 'string')
      || !/^oss-[a-z0-9-]+$/.test(config.region) || !/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(config.bucket)
      || !/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(config.prefix)
      || !/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(slug)) {
    throw new Error('请检查 OSS 区域、桶、前缀及小写对象名');
  }
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  for (const name of [slug, slug + '-' + sha256.slice(0, 16)]) {
    const key = config.prefix + '/' + name + '.webp';
    const url = 'https://' + config.bucket + '.' + config.region + '.aliyuncs.com/' + key;
    let state = await comparePublic(url, bytes);
    if (state === 'different') continue;
    if (state === 'missing') {
      const client = makeClient(config);
      let conflict = false;
      try {
        await client.put(key, bytes, { mime: 'image/webp', headers: { 'x-oss-forbid-overwrite': 'true' } });
      } catch (error) {
        if (error.status !== 409 || error.code !== 'FileAlreadyExists') {
          throw new Error('OSS 上传失败，HTTP ' + (Number(error.status) || '未知'));
        }
        conflict = true;
      }
      state = await comparePublic(url, bytes);
      if (conflict && state === 'different') continue;
      if (state !== 'match') throw new Error('OSS 对象保存后未通过逐字节校验');
    }
    return { key, url, sha256 };
  }
  throw new Error('已有对象内容不一致；保留原对象，请核对目标');
}

async function main() {
  const [profile, slug, file] = process.argv.slice(2);
  if (!profile || !slug || !file) throw new Error('用法：node publish.cjs <profile.json> <slug> <icon.webp>');
  const config = JSON.parse(fs.readFileSync(profile, 'utf8'));
  if (!path.isAbsolute(config.sdkRoot)) throw new Error('sdkRoot 应为本地绝对路径');
  const info = execFileSync('webpinfo', ['-summary', path.resolve(file)], { encoding: 'utf8' });
  const dimensions = [...info.matchAll(/^\s*(?:Width|Height): (\d+)$/gm)];
  if (dimensions.length < 2 || !dimensions.every(match => match[1] === '512')
      || !/^Number of frames: 1$/m.test(info) || info.includes('Animation: 1')) {
    throw new Error('需要 512 × 512 单帧 WebP');
  }
  console.log(JSON.stringify(await publish(config, slug, fs.readFileSync(file))));
}

module.exports = { publish };
if (require.main === module) main().catch(error => {
  // SDK 的原始错误可能包含签名请求细节，只展示本工具产生的业务错误。
  const message = /^(OSS |已有对象|公开回读|请检查|所选配置|需要 |用法：|sdkRoot )/.test(error.message)
    ? error.message : '执行失败，请核对本机配置、依赖和网络。';
  console.error(message);
  process.exitCode = 1;
});
