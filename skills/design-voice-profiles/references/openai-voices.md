# OpenAI Voices 与试听

使用前核对 [Custom voices](https://developers.openai.com/api/docs/guides/custom-voices) 的支持范围，尤其是用户要的是可复用声线、对话试听，还是按稿导出的文件。下面的映射来自 2026 年 12 月核对的接口。

| 声音卡内容 | 放在哪里 |
| --- | --- |
| 名称、稳定的声线描述 | 在 Voices 建声，或向 `POST /v1/audio/voices` 提交 `type: "prompt"`、`name`、`prompt` |
| 有代表性的 B 稿 | 可用作建声请求的 `script_hint`。该调用返回保存的声音 ID 和元数据 |
| A 稿或 B 稿，以及本条导演提示 | 文字创建的声音使用 GPT-Live。会话选同一个 `audio.output.voice.id`，保留原始声线描述，单次传一条导演提示和单独的待朗读文本 |

每次成功的创建请求都会保存一个新声音。为同一张卡保留已选 ID 和提示词，比较表演时复用。采集后逐字核对实际朗读，保留供应商提供的合成来源标识，公开试听标注 AI 合成。

目前 OpenAI 文字建声面向成人声音，文字建声的 ID 仅支持 GPT-Live。保留未成年角色的台词和选角说明，按需要安排获授权的真人配音。需要直接使用 Speech API 导出音频时，选其内置声线，或符合条件且经过同意录音流程的自定义声线。设计稿中不要填造出来的 voice ID 或试听地址。[Speech API](https://developers.openai.com/api/reference/resources/audio/subresources/speech/methods/create) · [Live 试听与朗读](https://developers.openai.com/api/docs/guides/live-conversations#greet-before-the-caller-speaks)
