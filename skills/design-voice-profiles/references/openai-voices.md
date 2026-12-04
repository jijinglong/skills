# OpenAI 建声与 Live 提示

## 创建与复用

打开 Voices，为稳定声线写 `prompt`。Playground 展示的五项 Characteristics 和四项滑块用来组织描述；使用 `POST /v1/audio/voices` 时发送 `type: "prompt"`、`name`、`prompt`，按需要加 `script_hint`。这些声音属性写进自然语言，勿将界面标签直接当作请求字段。建声提示词可与目标语言不同，建声样文用实际输出语言；双语目标让样文覆盖两种语言，描述各自口音。保留原始提示词和选定的声音 ID，每次成功创建都会保存一个新声音。[建声接口与声线特征](https://developers.openai.com/api/docs/guides/custom-voices#create-a-voice-from-a-description) · [声音与表演](https://developers.openai.com/api/docs/guides/live-prompting#personality)

当前文字建声面向成人声线，仅支持 GPT-Live。未成年角色保留台词和选角说明，可安排获授权的真人配音。直接通过 Speech API 导出文件时，可选内置声音或符合资格、已完成同意录音流程的定制声音。实际制作前复核支持范围。公开试听标注 AI 合成，保留服务提供的来源标识。[支持范围](https://developers.openai.com/api/docs/guides/custom-voices) · [Speech API](https://developers.openai.com/api/reference/resources/audio/subresources/speech/methods/create)

## 录一条指定台词

在 `session.audio.output.voice.id` 选已保存的声音，在 `session.instructions` 中保留原始声音描述，追加本条导演提示。A 稿用共用提示，B 稿用本人的场景提示。旁白的任务、停顿和听者关系写在会话指令里，台词单独发送。[选择音色](https://developers.openai.com/api/docs/guides/custom-voices#listen-to-the-voice-in-gpt-live)

下列为 GPT-Live 1.1 单人录音的行为示例，可与上面的声音描述及导演提示组合：

```text
为音色库录单人干声。收到朗读指令后开始，读完最后一个字停下。
Backchannel policy: 等候时保持安静。
Interruption policy: 收到明确停录指令就停下。
Delegation policy: 朗读由当前会话完成，无需后台工具。
```

会话建立后，用 `session.instructions.append` 发送逐字朗读指令，把本条台词单独包在 `<say>…</say>` 中。例如“用普通话逐字朗读以下台词一次，从正文直接开始。<say>现在听见雨声了吗？</say>”。检查实际音轨的增漏字、开场白和结尾，再保存通过的版本。应用要求每次播放都完全一致时，播放已验收的录音。[逐字措辞](https://developers.openai.com/api/docs/guides/live-prompting#context-and-exact-wording) · [事件格式](https://developers.openai.com/api/docs/guides/live-conversations#deliver-a-disclosure)

## 设计互动角色时

用 `session.instructions` 描述可以观察到的行为。例如“听学员说完猜测，只给一条线索，再等他试一次”。在 GPT-Live 1.1 模板中保留 `Backchannel policy`、`Interruption policy`、`Delegation policy` 三个标题，分别约定何时用简短回应表示在听、听到打断时怎样让出话轮，以及哪些实际能力需要交给后台。将业务工具和授权流程放在后端。测试角色时沿用同一音色 ID，以真实场景试一次停顿、追问或打断；如果只需改变表现，先调行为提示。[官方提示结构](https://developers.openai.com/api/docs/guides/live-prompting#recommended-prompt-structure) · [听者回应](https://developers.openai.com/api/docs/guides/live-prompting#backchannels)
