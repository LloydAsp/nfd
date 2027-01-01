const TOKEN = ENV_BOT_TOKEN // Get it from @BotFather
const WEBHOOK = '/endpoint'
const SECRET = ENV_BOT_SECRET // A-Z, a-z, 0-9, _ and -
const ADMIN_UID = ENV_ADMIN_UID // your user id, get it from https://t.me/username_to_id_bot

const NOTIFY_INTERVAL = 3600 * 1000;
const fraudDb = 'https://raw.githubusercontent.com/LloydAsp/nfd/main/data/fraud.db';
const notificationUrl = 'https://raw.githubusercontent.com/LloydAsp/nfd/main/data/notification.txt'
const startMsgUrl = 'https://raw.githubusercontent.com/LloydAsp/nfd/main/data/startMessage.md';

const enable_notification = true

// ========== 反广告验证配置 ==========
// 第一关：高数题验证（内置，无需额外服务）
const ENABLE_VERIFY = true
const MAX_VERIFY_ATTEMPTS = 5
const VERIFY_STATE_TTL = 1800 // 验证会话有效期（秒），默认 30 分钟
const VERIFY_COOLDOWN_TTL = 600 // 错误次数过多后的冷却时间（秒），默认 10 分钟

// 第二关：手性碳验证码（可选，需自建 ChiralCarbon_Captcha Go 服务）
// 在 Cloudflare Worker 变量中设置 ENV_CHIRAL_API_URL，例如: https://chiral.example.com
// 未设置时，自动跳过第二关，流程为：高数题 → 频道内容核验
const CHIRAL_API_URL = (typeof ENV_CHIRAL_API_URL !== 'undefined' && ENV_CHIRAL_API_URL)
  ? ENV_CHIRAL_API_URL.replace(/\/+$/, '')
  : ''
const CHIRAL_TIMEOUT_MS = 10000
const CHIRAL_COLS = ['A', 'B', 'C', 'D', 'E']
const CHIRAL_ROWS = ['1', '2', '3']

// 第三关：频道声明内容核验（内置，随机抽取第 x 条，要求发送完整内容）
const ENABLE_CHANNEL_VERIFY = true
const CHANNEL_ITEMS = [
  {
    id: 1,
    title: '目的与性质声明：',
    body: '本内容旨在呈现多元视角、促进理性思考和深度讨论。其中所涉及的某些观点、数据或结论可能存在广泛争议，并非定论或普遍共识。发布/分享此内容不代表我们完全赞同或支持其全部观点，而是为了提供一个信息参考和批判性思考的契机。'
  },
  {
    id: 2,
    title: '内容警示：',
    body: '以下内容可能涉及：* 争议性社会/政治/历史议题 * 不同意识形态或价值观的碰撞 * 前沿科学假说或未被完全证实的理论 * 可能引发强烈情绪反应的主题 请您知悉并自行评估是否继续。'
  },
  {
    id: 3,
    title: '信息准确性：',
    body: '我们已尽力确保所引用信息源的准确性和可靠性，并力求在呈现时保持客观。然而，鉴于议题的复杂性，个别信息的解读和真实性可能存在争议或需要持续验证。我们鼓励您通过多方信源进行交叉核实。'
  },
  {
    id: 4,
    title: '尊重与包容原则：',
    body: '我们坚信，建设性的对话应建立在相互尊重的基础上。我们不鼓励任何形式的人身攻击、仇恨言论或对不同立场的恶意贬损。期待各位能以开放、包容的心态，就观点本身进行有理有据的交流。'
  },
  {
    id: 5,
    title: '主观性与局限性：',
    body: '部分内容可能包含创作者的个人分析、解读或推论，这些内容不可避免地带有主观性和局限性。请勿将其视为绝对真理，而应作为启发思考的多种可能性之一。'
  },
  {
    id: 6,
    title: '责任豁免：',
    body: '您基于对本内容的理解而做出的任何决定或采取的任何行动，均需由您个人承担全部责任。本平台/创作者/发布者不对由此产生的任何直接或间接后果负责。'
  },
  {
    id: 7,
    title: '反馈与更正：',
    body: '我们深知认知永无止境。如果您发现内容中存在事实性错误，或希望以理性和有据的方式提出不同观点，我们非常欢迎您通过 [指定反馈渠道] 与我们联系。经核实后，我们将乐意做出更正或补充。'
  }
]

function getTotalStages() {
  return 1 + (CHIRAL_API_URL ? 1 : 0) + (ENABLE_CHANNEL_VERIFY ? 1 : 0)
}

function getStageDisplayNumber(stage) {
  if (stage === 1) return 1
  if (stage === 2) return 2
  return CHIRAL_API_URL ? 3 : 2
}

// 高数题库（覆盖极限、导数、定积分、级数、偏导、行列式、微分方程等）
const MATH_QUESTIONS = [
  {
    q: '求极限：lim(x→0) sin(x) / x = ?',
    options: ['0', '1', '∞', '不存在'],
    answer: '1'
  },
  {
    q: '求极限：lim(x→∞) (1 + 1/x)^x = ?',
    options: ['1', '2', 'e', '∞'],
    answer: 'e'
  },
  {
    q: '求极限：lim(x→0) (e^x - 1) / x = ?',
    options: ['0', '1', 'e', '1/e'],
    answer: '1'
  },
  {
    q: '求极限：lim(x→0) (1 - cos x) / x² = ?',
    options: ['0', '1/2', '1', '2'],
    answer: '1/2'
  },
  {
    q: '求极限：lim(x→0) ln(1 + 2x) / x = ?',
    options: ['1/2', '1', '2', 'ln 2'],
    answer: '2'
  },
  {
    q: '求极限：lim(x→0) tan(3x) / x = ?',
    options: ['1/3', '1', '3', '0'],
    answer: '3'
  },
  {
    q: '求极限：lim(x→∞) (2x² + 3x) / (x² - 1) = ?',
    options: ['0', '1', '2', '3'],
    answer: '2'
  },
  {
    q: '求极限：lim(x→0) (sin 5x) / (sin 2x) = ?',
    options: ['2/5', '5/2', '3', '1'],
    answer: '5/2'
  },
  {
    q: '求极限：lim(x→0) (√(1+x) - 1) / x = ?',
    options: ['0', '1/2', '1', '2'],
    answer: '1/2'
  },
  {
    q: '求极限：lim(x→0) (a^x - 1) / x (a>0) = ?',
    options: ['a', '1/a', 'ln a', '0'],
    answer: 'ln a'
  },
  {
    q: '已知 f(x) = x³ - 3x，求导数 f′(2) = ?',
    options: ['6', '9', '12', '3'],
    answer: '9'
  },
  {
    q: '已知 f(x) = ln(x² + 1)，求 f′(1) = ?',
    options: ['1/2', '1', '2', '0'],
    answer: '1'
  },
  {
    q: '已知 f(x) = e^(2x)，求 f′(0) = ?',
    options: ['0', '1', '2', 'e'],
    answer: '2'
  },
  {
    q: '已知 f(x) = sin(x)，求 f′(π/3) = ?',
    options: ['1/2', '√3/2', '√2/2', '-1/2'],
    answer: '1/2'
  },
  {
    q: '已知 f(x) = x · e^x，求 f′(0) = ?',
    options: ['0', '1', '2', 'e'],
    answer: '1'
  },
  {
    q: '已知 f(x) = cos(2x)，求 f′(π/4) = ?',
    options: ['-2', '-1', '0', '2'],
    answer: '-2'
  },
  {
    q: '已知 f(x) = x⁴，求二阶导数 f″(1) = ?',
    options: ['4', '6', '12', '24'],
    answer: '12'
  },
  {
    q: '已知 f(x) = arctan(x)，求 f′(1) = ?',
    options: ['1/2', '1', 'π/4', '2'],
    answer: '1/2'
  },
  {
    q: '计算定积分：∫₀¹ x² dx = ?',
    options: ['1/2', '1/3', '1/4', '1'],
    answer: '1/3'
  },
  {
    q: '计算定积分：∫₀^π sin(x) dx = ?',
    options: ['0', '1', '2', 'π'],
    answer: '2'
  },
  {
    q: '计算定积分：∫₁^e (1/x) dx = ?',
    options: ['0', '1', 'e', 'e - 1'],
    answer: '1'
  },
  {
    q: '计算定积分：∫₀¹ e^x dx = ?',
    options: ['1', 'e', 'e - 1', 'e + 1'],
    answer: 'e - 1'
  },
  {
    q: '计算定积分：∫₀^(π/2) cos(x) dx = ?',
    options: ['0', '1', '2', 'π/2'],
    answer: '1'
  },
  {
    q: '计算定积分：∫₋₁¹ x³ dx = ?',
    options: ['-1/2', '0', '1/2', '1'],
    answer: '0'
  },
  {
    q: '计算定积分：∫₀¹ (2x + 1) dx = ?',
    options: ['1', '2', '3', '4'],
    answer: '2'
  },
  {
    q: '计算定积分：∫₀¹ 1 / (1 + x²) dx = ?',
    options: ['π/6', 'π/4', 'π/2', '1'],
    answer: 'π/4'
  },
  {
    q: '求无穷级数和：∑(n=1→∞) 1 / 2ⁿ = ?',
    options: ['1/2', '1', '2', '发散'],
    answer: '1'
  },
  {
    q: '求偏导数：z = x²y + y³，在点 (1, 2) 处 ∂z/∂x = ?',
    options: ['2', '4', '8', '13'],
    answer: '4'
  },
  {
    q: '求二阶行列式 |2  3; 1  4| 的值：',
    options: ['5', '7', '11', '-5'],
    answer: '5'
  },
  {
    q: '欧拉公式 e^(iπ) + 1 = ?',
    options: ['-1', '0', '1', 'i'],
    answer: '0'
  },
  {
    q: '求函数 f(x) = x·ln(x) - x 的导数 f′(x) = ?',
    options: ['ln(x)', 'ln(x) + 1', '1/x', 'ln(x) - 1'],
    answer: 'ln(x)'
  },
  {
    q: '反常积分 ∫₁^(+∞) (1 / x²) dx = ?',
    options: ['0', '1/2', '1', '发散'],
    answer: '1'
  }
]

/**
 * Return url to telegram api, optionally with parameters added
 */
function apiUrl (methodName, params = null) {
  let query = ''
  if (params) {
    query = '?' + new URLSearchParams(params).toString()
  }
  return `https://api.telegram.org/bot${TOKEN}/${methodName}${query}`
}

function requestTelegram(methodName, body, params = null){
  return fetch(apiUrl(methodName, params), body)
    .then(r => r.json())
}

function makeReqBody(body){
  return {
    method:'POST',
    headers:{
      'content-type':'application/json'
    },
    body:JSON.stringify(body)
  }
}

function sendMessage(msg = {}){
  return requestTelegram('sendMessage', makeReqBody(msg))
}

function copyMessage(msg = {}){
  return requestTelegram('copyMessage', makeReqBody(msg))
}

function forwardMessage(msg){
  return requestTelegram('forwardMessage', makeReqBody(msg))
}

function answerCallbackQuery(msg = {}){
  return requestTelegram('answerCallbackQuery', makeReqBody(msg))
}

function editMessageText(msg = {}){
  return requestTelegram('editMessageText', makeReqBody(msg))
}

function editMessageCaption(msg = {}){
  return requestTelegram('editMessageCaption', makeReqBody(msg))
}

function deleteMessage(chatId, messageId){
  return requestTelegram('deleteMessage', makeReqBody({
    chat_id: chatId,
    message_id: messageId
  }))
}

async function sendPhotoBytes(chatId, bytes, filename, caption, replyMarkup){
  const formData = new FormData()
  formData.append('chat_id', chatId.toString())
  formData.append('photo', new Blob([bytes], { type: 'image/png' }), filename)
  if (caption) {
    formData.append('caption', caption)
  }
  if (replyMarkup) {
    formData.append('reply_markup', JSON.stringify(replyMarkup))
  }
  return fetch(apiUrl('sendPhoto'), {
    method: 'POST',
    body: formData
  }).then(r => r.json())
}

/**
 * Wait for requests to the worker
 */
addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (url.pathname === WEBHOOK) {
    event.respondWith(handleWebhook(event))
  } else if (url.pathname === '/registerWebhook') {
    event.respondWith(registerWebhook(event, url, WEBHOOK, SECRET))
  } else if (url.pathname === '/unRegisterWebhook') {
    event.respondWith(unRegisterWebhook(event))
  } else {
    event.respondWith(new Response('No handler for this request'))
  }
})

/**
 * Handle requests to WEBHOOK
 * https://core.telegram.org/bots/api#update
 */
async function handleWebhook (event) {
  // Check secret
  if (event.request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== SECRET) {
    return new Response('Unauthorized', { status: 403 })
  }

  // Read request body synchronously
  const update = await event.request.json()
  // Deal with response asynchronously
  event.waitUntil(onUpdate(update))

  return new Response('Ok')
}

/**
 * Handle incoming Update
 * https://core.telegram.org/bots/api#update
 */
async function onUpdate (update) {
  if ('callback_query' in update) {
    await onCallbackQuery(update.callback_query)
    return
  }
  if ('message' in update) {
    await onMessage(update.message)
  }
}

/**
 * Handle incoming Message
 * https://core.telegram.org/bots/api#message
 */
async function onMessage (message) {
  if (message.text === '/start') {
    let startMsg = await fetch(startMsgUrl).then(r => r.text())
    await sendMessage({
      chat_id: message.chat.id,
      text: startMsg,
    })
    if (ENABLE_VERIFY && message.chat.id.toString() !== ADMIN_UID) {
      let isblocked = await nfd.get('isblocked-' + message.chat.id, { type: 'json' })
      let isVerified = await nfd.get('verified-' + message.chat.id, { type: 'json' })
      if (!isblocked && !isVerified) {
        return startVerification(message.chat.id)
      }
    }
    return
  }
  if(message.chat.id.toString() === ADMIN_UID){
    if(!message?.reply_to_message?.chat){
      return sendMessage({
        chat_id:ADMIN_UID,
        text:'使用方法，回复转发的消息，并发送回复消息，或者`/block`、`/unblock`、`/checkblock`、`/verify`、`/resetverify`等指令'
      })
    }
    if(/^\/block$/.exec(message.text)){
      return handleBlock(message)
    }
    if(/^\/unblock$/.exec(message.text)){
      return handleUnBlock(message)
    }
    if(/^\/checkblock$/.exec(message.text)){
      return checkBlock(message)
    }
    if(/^\/verify$/.exec(message.text)){
      return handleAdminVerify(message)
    }
    if(/^\/resetverify$/.exec(message.text)){
      return handleAdminResetVerify(message)
    }
    let guestChantId = await nfd.get('msg-map-' + message?.reply_to_message.message_id,
                                      { type: "json" })
    return copyMessage({
      chat_id: guestChantId,
      from_chat_id:message.chat.id,
      message_id:message.message_id,
    })
  }
  return handleGuestMessage(message)
}

async function handleGuestMessage(message){
  let chatId = message.chat.id;
  let isblocked = await nfd.get('isblocked-' + chatId, { type: "json" })
  
  if(isblocked){
    return sendMessage({
      chat_id: chatId,
      text:'Your are blocked'
    })
  }

  // 反广告人机验证拦截
  if (ENABLE_VERIFY) {
    let isVerified = await nfd.get('verified-' + chatId, { type: 'json' })
    if (!isVerified) {
      let cooldown = await nfd.get('verify-ban-' + chatId, { type: 'json' })
      if (cooldown && Date.now() < cooldown) {
        let remainSec = Math.ceil((cooldown - Date.now()) / 1000)
        return sendMessage({
          chat_id: chatId,
          text: `⚠️ 验证失败次数过多，请在 ${remainSec} 秒后重试。`
        })
      }
      let state = await nfd.get('verify-state-' + chatId, { type: 'json' })
      if (state) {
        if (state.stage === 3) {
          return handleChannelAnswer(message, state)
        }
        let tip = state.stage === 1
          ? `🔒 请先点击上方高数题的答案按钮完成第 ${getStageDisplayNumber(1)}/${getTotalStages()} 关验证，通过后消息才会被转发。`
          : `🔒 请先点击上方手性碳图片的网格按钮并提交，完成第 ${getStageDisplayNumber(2)}/${getTotalStages()} 关验证。`
        return sendMessage({
          chat_id: chatId,
          text: tip
        })
      }
      return startVerification(chatId)
    }
  }

  let forwardReq = await forwardMessage({
    chat_id:ADMIN_UID,
    from_chat_id:message.chat.id,
    message_id:message.message_id
  })
  console.log(JSON.stringify(forwardReq))
  if(forwardReq.ok){
    await nfd.put('msg-map-' + forwardReq.result.message_id, chatId)
  }
  return handleNotify(message)
}

// ========== 验证流程逻辑 ==========

function shuffleArray(arr) {
  let copy = arr.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function buildMathKeyboard(options) {
  return {
    inline_keyboard: [
      [
        { text: options[0], callback_data: 'm:0' },
        { text: options[1], callback_data: 'm:1' }
      ],
      [
        { text: options[2], callback_data: 'm:2' },
        { text: options[3], callback_data: 'm:3' }
      ]
    ]
  }
}

function buildChiralKeyboard(selected = []) {
  const selectedSet = new Set(selected)
  const rows = CHIRAL_ROWS.map(row =>
    CHIRAL_COLS.map(col => {
      const cell = col + row
      return {
        text: selectedSet.has(cell) ? `✅ ${cell}` : cell,
        callback_data: `c:t:${cell}`
      }
    })
  )
  rows.push([
    { text: '🔄 换一题', callback_data: 'c:refresh' },
    { text: '✅ 提交验证', callback_data: 'c:submit' }
  ])
  return { inline_keyboard: rows }
}

function buildChiralCaption(selected = [], attempts = 0, prefix = '') {
  const totalStageText = `【人机验证 ${getStageDisplayNumber(2)}/${getTotalStages()} - 手性碳识别】`
  const selectedText = selected.length > 0 ? selected.join(', ') : '未选择'
  const remainText = attempts > 0 ? `\n⚠️ 剩余尝试次数：${MAX_VERIFY_ATTEMPTS - attempts}` : ''
  const header = prefix ? `${prefix}\n\n` : ''
  return (
    `${header}${totalStageText}\n` +
    `请观察分子结构图，点击所有包含【手性碳原子】的网格区域（可多选），选完后点击「提交验证」。\n` +
    `（列 A–E，行 1–3）\n` +
    `当前已选：${selectedText}${remainText}`
  )
}

function base64ToBytes(dataUri) {
  const clean = dataUri.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '')
  const binary = atob(clean)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

function normalizeRegions(regions) {
  if (!Array.isArray(regions)) return []
  return Array.from(
    new Set(
      regions.map(r => String(r).trim().toUpperCase()).filter(Boolean)
    )
  ).sort()
}

async function fetchChiralCaptcha() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), CHIRAL_TIMEOUT_MS)
  try {
    const resp = await fetch(`${CHIRAL_API_URL}/captcha/chiralCarbon/getChiralCarbonCaptcha`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hint: false, answer: true }),
      signal: controller.signal
    })
    if (!resp.ok) {
      throw new Error(`ChiralCarbon API HTTP ${resp.status}`)
    }
    const json = await resp.json()
    const payload = json?.data?.data
    if (!payload || !payload.base64 || !Array.isArray(payload.regions) || payload.regions.length === 0) {
      throw new Error('Invalid ChiralCarbon API response')
    }
    return {
      regions: normalizeRegions(payload.regions),
      cid: payload.cid,
      base64: payload.base64
    }
  } finally {
    clearTimeout(timer)
  }
}

async function startVerification(chatId) {
  const cooldown = await nfd.get('verify-ban-' + chatId, { type: 'json' })
  if (cooldown && Date.now() < cooldown) {
    const remainSec = Math.ceil((cooldown - Date.now()) / 1000)
    return sendMessage({
      chat_id: chatId,
      text: `⚠️ 验证失败次数过多，请在 ${remainSec} 秒后重试。`
    })
  }
  return sendMathChallenge(chatId, 0)
}

async function sendMathChallenge(chatId, attempts = 0, prefix = '') {
  const item = MATH_QUESTIONS[Math.floor(Math.random() * MATH_QUESTIONS.length)]
  const options = shuffleArray(item.options)
  const answerIndex = options.indexOf(item.answer)
  const stageLabel = `${getStageDisplayNumber(1)}/${getTotalStages()}`
  const header = prefix ? `${prefix}\n\n` : ''
  const remainText = attempts > 0 ? `\n⚠️ 剩余尝试次数：${MAX_VERIFY_ATTEMPTS - attempts}` : ''
  const text =
    `${header}【人机验证 ${stageLabel} - 高数题】\n` +
    `为防止广告骚扰，请先完成以下验证后即可正常私聊：\n\n` +
    `${item.q}${remainText}`

  const res = await sendMessage({
    chat_id: chatId,
    text,
    reply_markup: buildMathKeyboard(options)
  })

  const state = {
    stage: 1,
    answerIndex,
    answer: item.answer,
    question: item.q,
    options,
    attempts,
    messageId: res?.result?.message_id || null
  }
  await nfd.put('verify-state-' + chatId, JSON.stringify(state), { expirationTtl: VERIFY_STATE_TTL })
  return res
}

async function sendChiralChallenge(chatId, attempts = 0, prefix = '') {
  try {
    const captcha = await fetchChiralCaptcha()
    const bytes = base64ToBytes(captcha.base64)
    const caption = buildChiralCaption([], attempts, prefix)
    const res = await sendPhotoBytes(
      chatId,
      bytes,
      `captcha-${captcha.cid || 'chiral'}.png`,
      caption,
      buildChiralKeyboard([])
    )
    if (!res?.ok) {
      throw new Error(`Telegram sendPhoto failed: ${JSON.stringify(res)}`)
    }
    const state = {
      stage: 2,
      regions: captcha.regions,
      cid: captcha.cid || null,
      selected: [],
      attempts,
      messageId: res.result.message_id
    }
    await nfd.put('verify-state-' + chatId, JSON.stringify(state), { expirationTtl: VERIFY_STATE_TTL })
    return res
  } catch (err) {
    console.error('ChiralCarbon captcha error:', err)
    const fallbackState = {
      stage: 2,
      regions: [],
      selected: [],
      attempts,
      messageId: null,
      loadFailed: true
    }
    await nfd.put('verify-state-' + chatId, JSON.stringify(fallbackState), { expirationTtl: VERIFY_STATE_TTL })
    return sendMessage({
      chat_id: chatId,
      text: '⚠️ 手性碳验证服务暂时不可用，请稍后点击下方按钮重试。',
      reply_markup: {
        inline_keyboard: [[{ text: '🔄 重新获取验证图', callback_data: 'c:refresh' }]]
      }
    })
  }
}

function normalizeChannelText(str) {
  if (!str) return ''
  return String(str)
    .trim()
    // 去掉开头的序号，如 "1." / "1、" / "(1)" / "（1）"
    .replace(/^(?:[（(]?\d+[）)]?[、.．:：]?\s*)/, '')
    // 去掉空白、列表符号与常见中英文标点（忽略排版差异，但仍要求完整内容一致）
    .replace(/[\s*#•·\-—–_.,;:!?'"`()\[\]{}\/\\，。；：！？、‘’“”（）【】《》]/g, '')
    .toLowerCase()
}

async function sendChannelChallenge(chatId, attempts = 0, prefix = '', excludeId = null) {
  const pool = excludeId && CHANNEL_ITEMS.length > 1
    ? CHANNEL_ITEMS.filter(item => item.id !== excludeId)
    : CHANNEL_ITEMS
  const item = pool[Math.floor(Math.random() * pool.length)]
  const stageLabel = `${getStageDisplayNumber(3)}/${getTotalStages()}`
  const header = prefix ? `${prefix}\n\n` : ''
  const remainText = attempts > 0 ? `\n⚠️ 剩余尝试次数：${MAX_VERIFY_ATTEMPTS - attempts}` : ''
  const text =
    `${header}【人机验证 ${stageLabel} - 频道内容核验】\n` +
    `请直接发送频道声明中【第 ${item.id} 条】的完整内容：\n` +
    `（提示：可直接从频道复制粘贴，忽略空格/换行/标点格式差异）${remainText}`

  const res = await sendMessage({
    chat_id: chatId,
    text,
    reply_markup: {
      inline_keyboard: [[{ text: '🔄 换一题', callback_data: 'ch:refresh' }]]
    }
  })

  const state = {
    stage: 3,
    itemId: item.id,
    attempts,
    messageId: res?.result?.message_id || null
  }
  await nfd.put('verify-state-' + chatId, JSON.stringify(state), { expirationTtl: VERIFY_STATE_TTL })
  return res
}

async function handleChannelAnswer(message, state) {
  const chatId = message.chat.id
  if (!message.text) {
    return sendMessage({
      chat_id: chatId,
      text: `🔒 请发送文字消息，内容为频道声明中【第 ${state.itemId} 条】的完整内容。`
    })
  }
  const item = CHANNEL_ITEMS.find(it => it.id === state.itemId)
  if (!item) {
    return sendChannelChallenge(chatId, state.attempts || 0)
  }

  const userNorm = normalizeChannelText(message.text)
  const fullNorm = normalizeChannelText(item.title + item.body)
  const bodyNorm = normalizeChannelText(item.body)

  if (userNorm && (userNorm === fullNorm || userNorm === bodyNorm)) {
    return completeVerification(chatId)
  }

  const nextAttempts = (state.attempts || 0) + 1
  if (nextAttempts >= MAX_VERIFY_ATTEMPTS) {
    return triggerCooldown(chatId)
  }

  return sendChannelChallenge(
    chatId,
    nextAttempts,
    `❌ 第 ${item.id} 条内容核验未通过，请发送完整原文（已为你更换题目）：`,
    item.id
  )
}

async function completeVerification(chatId, editMsgId = null, isPhoto = false) {
  await nfd.put('verified-' + chatId, JSON.stringify(true))
  await nfd.delete('verify-state-' + chatId)
  await nfd.delete('verify-ban-' + chatId)

  const successText = '🎉 验证通过！现在你可以直接发送消息联系主人了（若刚才发过消息，请重新发送一次）。'
  if (editMsgId) {
    if (isPhoto) {
      await editMessageCaption({
        chat_id: chatId,
        message_id: editMsgId,
        caption: successText,
        reply_markup: { inline_keyboard: [] }
      })
      return
    }
    await editMessageText({
      chat_id: chatId,
      message_id: editMsgId,
      text: successText,
      reply_markup: { inline_keyboard: [] }
    })
    return
  }
  await sendMessage({
    chat_id: chatId,
    text: successText
  })
}

async function triggerCooldown(chatId, messageId = null, isPhoto = false) {
  const banUntil = Date.now() + VERIFY_COOLDOWN_TTL * 1000
  await nfd.put('verify-ban-' + chatId, JSON.stringify(banUntil), { expirationTtl: VERIFY_COOLDOWN_TTL })
  await nfd.delete('verify-state-' + chatId)

  const text = `❌ 验证失败次数过多（${MAX_VERIFY_ATTEMPTS} 次），请 ${Math.ceil(VERIFY_COOLDOWN_TTL / 60)} 分钟后再试。`
  if (messageId) {
    if (isPhoto) {
      return editMessageCaption({
        chat_id: chatId,
        message_id: messageId,
        caption: text,
        reply_markup: { inline_keyboard: [] }
      })
    }
    return editMessageText({
      chat_id: chatId,
      message_id: messageId,
      text,
      reply_markup: { inline_keyboard: [] }
    })
  }
  return sendMessage({ chat_id: chatId, text })
}

async function onCallbackQuery(callbackQuery) {
  const data = callbackQuery.data || ''
  const msg = callbackQuery.message
  if (!msg || !msg.chat) {
    return answerCallbackQuery({ callback_query_id: callbackQuery.id })
  }
  const chatId = msg.chat.id
  const messageId = msg.message_id

  if (chatId.toString() === ADMIN_UID) {
    return answerCallbackQuery({ callback_query_id: callbackQuery.id })
  }

  const isblocked = await nfd.get('isblocked-' + chatId, { type: 'json' })
  if (isblocked) {
    return answerCallbackQuery({
      callback_query_id: callbackQuery.id,
      text: 'You are blocked',
      show_alert: true
    })
  }

  const isVerified = await nfd.get('verified-' + chatId, { type: 'json' })
  if (isVerified) {
    return answerCallbackQuery({
      callback_query_id: callbackQuery.id,
      text: '你已通过验证，可以直接发送消息。'
    })
  }

  const state = await nfd.get('verify-state-' + chatId, { type: 'json' })
  if (!state) {
    await answerCallbackQuery({
      callback_query_id: callbackQuery.id,
      text: '验证已过期，请重新发送消息获取新题目。',
      show_alert: true
    })
    return startVerification(chatId)
  }

  // 第一关：高数题回调
  if (data.startsWith('m:')) {
    if (state.stage !== 1) {
      return answerCallbackQuery({ callback_query_id: callbackQuery.id, text: '当前不在第 1 关' })
    }
    const chosenIdx = parseInt(data.slice(2), 10)
    if (Number.isNaN(chosenIdx)) {
      return answerCallbackQuery({ callback_query_id: callbackQuery.id })
    }
    if (chosenIdx === state.answerIndex) {
      if (CHIRAL_API_URL) {
        await answerCallbackQuery({
          callback_query_id: callbackQuery.id,
          text: `✅ 第 ${getStageDisplayNumber(1)}/${getTotalStages()} 关通过！正在加载手性碳验证码…`
        })
        await editMessageText({
          chat_id: chatId,
          message_id: messageId,
          text: `✅ 第 ${getStageDisplayNumber(1)}/${getTotalStages()} 关高数题通过！（${state.question} → ${state.answer}）\n正在加载下一关手性碳验证码…`,
          reply_markup: { inline_keyboard: [] }
        })
        return sendChiralChallenge(chatId, 0)
      }
      if (ENABLE_CHANNEL_VERIFY) {
        await answerCallbackQuery({
          callback_query_id: callbackQuery.id,
          text: `✅ 第 ${getStageDisplayNumber(1)}/${getTotalStages()} 关通过！正在加载频道内容核验…`
        })
        await editMessageText({
          chat_id: chatId,
          message_id: messageId,
          text: `✅ 第 ${getStageDisplayNumber(1)}/${getTotalStages()} 关高数题通过！（${state.question} → ${state.answer}）`,
          reply_markup: { inline_keyboard: [] }
        })
        return sendChannelChallenge(chatId, 0)
      }
      await answerCallbackQuery({
        callback_query_id: callbackQuery.id,
        text: '✅ 验证通过！'
      })
      return completeVerification(chatId, messageId, false)
    }

    const nextAttempts = (state.attempts || 0) + 1
    if (nextAttempts >= MAX_VERIFY_ATTEMPTS) {
      await answerCallbackQuery({
        callback_query_id: callbackQuery.id,
        text: '验证失败次数过多，请稍后再试。',
        show_alert: true
      })
      return triggerCooldown(chatId, messageId, false)
    }
    await answerCallbackQuery({
      callback_query_id: callbackQuery.id,
      text: `❌ 回答错误，已为你更换新题（剩余 ${MAX_VERIFY_ATTEMPTS - nextAttempts} 次）`,
      show_alert: true
    })
    await editMessageText({
      chat_id: chatId,
      message_id: messageId,
      text: `❌ 回答错误：${state.question}`,
      reply_markup: { inline_keyboard: [] }
    })
    return sendMathChallenge(chatId, nextAttempts, '❌ 上一题回答错误，请重试：')
  }

  // 第二关：手性碳验证码回调
  if (data.startsWith('c:')) {
    if (state.stage !== 2) {
      return answerCallbackQuery({ callback_query_id: callbackQuery.id, text: '请先完成第 1 关高数题' })
    }

    if (data === 'c:refresh') {
      await answerCallbackQuery({
        callback_query_id: callbackQuery.id,
        text: '正在更换题目…'
      })
      await deleteMessage(chatId, messageId).catch(() => {})
      return sendChiralChallenge(chatId, state.attempts || 0)
    }

    if (data.startsWith('c:t:')) {
      const cell = data.slice(4)
      if (cell.length !== 2 || !CHIRAL_COLS.includes(cell[0]) || !CHIRAL_ROWS.includes(cell[1])) {
        return answerCallbackQuery({ callback_query_id: callbackQuery.id })
      }
      const selectedSet = new Set(state.selected || [])
      if (selectedSet.has(cell)) {
        selectedSet.delete(cell)
      } else {
        selectedSet.add(cell)
      }
      state.selected = Array.from(selectedSet).sort()
      await nfd.put('verify-state-' + chatId, JSON.stringify(state), { expirationTtl: VERIFY_STATE_TTL })
      await editMessageCaption({
        chat_id: chatId,
        message_id: messageId,
        caption: buildChiralCaption(state.selected, state.attempts || 0),
        reply_markup: buildChiralKeyboard(state.selected)
      })
      return answerCallbackQuery({
        callback_query_id: callbackQuery.id,
        text: selectedSet.has(cell) ? `已选中 ${cell}` : `已取消 ${cell}`
      })
    }

    if (data === 'c:submit') {
      if (state.loadFailed || !Array.isArray(state.regions) || state.regions.length === 0) {
        return answerCallbackQuery({
          callback_query_id: callbackQuery.id,
          text: '请先点击「重新获取验证图」。',
          show_alert: true
        })
      }
      const userSelected = normalizeRegions(state.selected || [])
      if (userSelected.length === 0) {
        return answerCallbackQuery({
          callback_query_id: callbackQuery.id,
          text: '请至少选择一个包含手性碳的网格！',
          show_alert: true
        })
      }
      const expected = normalizeRegions(state.regions)
      const isMatch =
        userSelected.length === expected.length &&
        userSelected.every((val, idx) => val === expected[idx])

      if (isMatch) {
        if (ENABLE_CHANNEL_VERIFY) {
          await answerCallbackQuery({
            callback_query_id: callbackQuery.id,
            text: `✅ 第 ${getStageDisplayNumber(2)}/${getTotalStages()} 关通过！正在加载频道内容核验…`
          })
          await editMessageCaption({
            chat_id: chatId,
            message_id: messageId,
            caption: `✅ 第 ${getStageDisplayNumber(2)}/${getTotalStages()} 关手性碳识别通过！`,
            reply_markup: { inline_keyboard: [] }
          })
          return sendChannelChallenge(chatId, 0)
        }
        await answerCallbackQuery({
          callback_query_id: callbackQuery.id,
          text: '🎉 验证通过！'
        })
        return completeVerification(chatId, messageId, true)
      }

      const nextAttempts = (state.attempts || 0) + 1
      if (nextAttempts >= MAX_VERIFY_ATTEMPTS) {
        await answerCallbackQuery({
          callback_query_id: callbackQuery.id,
          text: '验证失败次数过多，请稍后再试。',
          show_alert: true
        })
        return triggerCooldown(chatId, messageId, true)
      }
      await answerCallbackQuery({
        callback_query_id: callbackQuery.id,
        text: `❌ 选择不正确，已更换新题（剩余 ${MAX_VERIFY_ATTEMPTS - nextAttempts} 次）`,
        show_alert: true
      })
      await editMessageCaption({
        chat_id: chatId,
        message_id: messageId,
        caption: `❌ 验证失败（你选择了：${userSelected.join(', ')}）`,
        reply_markup: { inline_keyboard: [] }
      })
      return sendChiralChallenge(chatId, nextAttempts, '❌ 上一题手性碳选择错误，请重试：')
    }
  }

  // 第三关：频道内容核验换题回调
  if (data === 'ch:refresh') {
    if (state.stage !== 3) {
      return answerCallbackQuery({ callback_query_id: callbackQuery.id, text: '当前不在频道内容核验关卡' })
    }
    await answerCallbackQuery({
      callback_query_id: callbackQuery.id,
      text: '正在更换题目…'
    })
    await editMessageText({
      chat_id: chatId,
      message_id: messageId,
      text: '已更换题目，请回答下方新问题：',
      reply_markup: { inline_keyboard: [] }
    }).catch(() => {})
    return sendChannelChallenge(chatId, state.attempts || 0, '', state.itemId)
  }

  return answerCallbackQuery({ callback_query_id: callbackQuery.id })
}

async function handleNotify(message){
  // 先判断是否是诈骗人员，如果是，则直接提醒
  // 如果不是，则根据时间间隔提醒：用户id，交易注意点等
  let chatId = message.chat.id;
  if(await isFraud(chatId)){
    return sendMessage({
      chat_id: ADMIN_UID,
      text:`检测到骗子，UID${chatId}`
    })
  }
  if(enable_notification){
    let lastMsgTime = await nfd.get('lastmsg-' + chatId, { type: "json" })
    if(!lastMsgTime || Date.now() - lastMsgTime > NOTIFY_INTERVAL){
      await nfd.put('lastmsg-' + chatId, Date.now())
      return sendMessage({
        chat_id: ADMIN_UID,
        text:await fetch(notificationUrl).then(r => r.text())
      })
    }
  }
}

async function handleBlock(message){
  let guestChantId = await nfd.get('msg-map-' + message.reply_to_message.message_id,
                                      { type: "json" })
  if(guestChantId === ADMIN_UID){
    return sendMessage({
      chat_id: ADMIN_UID,
      text:'不能屏蔽自己'
    })
  }
  await nfd.put('isblocked-' + guestChantId, true)

  return sendMessage({
    chat_id: ADMIN_UID,
    text: `UID:${guestChantId}屏蔽成功`,
  })
}

async function handleUnBlock(message){
  let guestChantId = await nfd.get('msg-map-' + message.reply_to_message.message_id,
  { type: "json" })

  await nfd.put('isblocked-' + guestChantId, false)

  return sendMessage({
    chat_id: ADMIN_UID,
    text:`UID:${guestChantId}解除屏蔽成功`,
  })
}

async function checkBlock(message){
  let guestChantId = await nfd.get('msg-map-' + message.reply_to_message.message_id,
  { type: "json" })
  let blocked = await nfd.get('isblocked-' + guestChantId, { type: "json" })

  return sendMessage({
    chat_id: ADMIN_UID,
    text: `UID:${guestChantId}` + (blocked ? '被屏蔽' : '没有被屏蔽')
  })
}

async function handleAdminVerify(message){
  let guestChatId = await nfd.get('msg-map-' + message.reply_to_message.message_id,
  { type: "json" })
  if (!guestChatId) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: '未找到对应的用户 UID'
    })
  }
  await nfd.put('verified-' + guestChatId, JSON.stringify(true))
  await nfd.delete('verify-state-' + guestChatId)
  await nfd.delete('verify-ban-' + guestChatId)
  return sendMessage({
    chat_id: ADMIN_UID,
    text: `UID:${guestChatId} 已手动标记为验证通过`
  })
}

async function handleAdminResetVerify(message){
  let guestChatId = await nfd.get('msg-map-' + message.reply_to_message.message_id,
  { type: "json" })
  if (!guestChatId) {
    return sendMessage({
      chat_id: ADMIN_UID,
      text: '未找到对应的用户 UID'
    })
  }
  await nfd.delete('verified-' + guestChatId)
  await nfd.delete('verify-state-' + guestChatId)
  await nfd.delete('verify-ban-' + guestChatId)
  return sendMessage({
    chat_id: ADMIN_UID,
    text: `UID:${guestChatId} 验证状态已重置，下次发言需重新验证`
  })
}

/**
 * Send plain text message
 * https://core.telegram.org/bots/api#sendmessage
 */
async function sendPlainText (chatId, text) {
  return sendMessage({
    chat_id: chatId,
    text
  })
}

/**
 * Set webhook to this worker's url
 * https://core.telegram.org/bots/api#setwebhook
 */
async function registerWebhook (event, requestUrl, suffix, secret) {
  // https://core.telegram.org/bots/api#setwebhook
  const webhookUrl = `${requestUrl.protocol}//${requestUrl.hostname}${suffix}`
  const r = await (await fetch(apiUrl('setWebhook', { url: webhookUrl, secret_token: secret }))).json()
  return new Response('ok' in r && r.ok ? 'Ok' : JSON.stringify(r, null, 2))
}

/**
 * Remove webhook
 * https://core.telegram.org/bots/api#setwebhook
 */
async function unRegisterWebhook (event) {
  const r = await (await fetch(apiUrl('setWebhook', { url: '' }))).json()
  return new Response('ok' in r && r.ok ? 'Ok' : JSON.stringify(r, null, 2))
}

async function isFraud(id){
  id = id.toString()
  let db = await fetch(fraudDb).then(r => r.text())
  let arr = db.split('\n').filter(v => v)
  console.log(JSON.stringify(arr))
  let flag = arr.filter(v => v === id).length !== 0
  console.log(flag)
  return flag
}