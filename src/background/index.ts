import { useWalletStore } from "../store/WalletStore"
import injectMyWallet from "./injected-helper"
import * as constant from "./type_constant"

console.log("new wallet background 脚本启动了")

const initWallet = async () => {
  const walletStore = useWalletStore.getState()
  console.log("初始化钱包状态完成")
}

// 注册消息监听器
const setupMessageListener = () => {
  console.log("🔄 监听来自 message-bridge 的消息")
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log(
      "background 收到消息:",
      message.type,
      "来自标签页：",
      sender.tab?.id
    )
    // 处理连接请求
    if (message.type === constant.WALLET_CONNECT) {
      const walletStore = useWalletStore.getState()
      try {
        walletStore
          .connect()
          .then(() => {
            const account = walletStore.currentAccount
            sendResponse({
              data: { account }
            })
          })
          .catch((error) => {
            sendResponse({
              data: { error: error.message }
            })
          })
      } catch (error) {
        sendResponse({
          data: { error: error instanceof Error ? error.message : "连接失败" }
        })
      }
      return true
    }

    // 获取账号请求
    if (message.type === constant.WALLET_GET_ACCOUNT) {
      const walletStore = useWalletStore.getState()
      const account = walletStore.currentAccount
      sendResponse({
        data: { account }
      })
      return true
    }

    // 处理签名
    if (message.type === constant.WALLET_SIGN_MESSAGE) {
      if (!message.data || !message.data.message) {
        sendResponse({
          data: { error: "缺少签名信息" }
        })
        return true
      }
      const walletStore = useWalletStore.getState()
      try {
        walletStore
          .signMessage(message.data.message)
          .then((signedMessage) => {
            sendResponse({
              data: { signedMessage }
            })
          })
          .catch((error) => {
            sendResponse({
              data: { error: error.message }
            })
          })
      } catch (error) {
        sendResponse({
          data: { error: error instanceof Error ? error.message : "签名失败" }
        })
      }
      return true
    }

    // 处理断开连接
    if (message.type === constant.WALLET_DISCONNECT) {
      const walletStore = useWalletStore.getState()
      walletStore.disconnect()
      sendResponse({
        data: { success: true }
      })
      return true
    }

    // 未知类型消息
    sendResponse({
      data: { error: "未知消息类型" }
    })
    return true
  })
}

// 注册钱包脚本到页面
const setupScriptInjection = () => {
  console.log("🔄 注册钱包脚本到页面")
  // 页面一打开/一跳转就做点什么
  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    console.log("🔄 onUpdated", tabId, changeInfo, tab)
    if (
      changeInfo.status === "complete" &&
      tab.url &&
      !tab.url.startsWith("chrome://")
    ) {
      // 把一段函数活生生塞进目标网页里去执行
      // 等价于手动打开 DevTools → Console → 贴入函数并回车，只不过现在是扩展自动完成
      /**
       * • "MAIN" → 插到页面本身的 JS 环境（和网页自己的代码同域，能直接 window.xxx = ...）。
       •  若不写，默认 "ISOLATED"，只能访问 DOM，挂不到 window.ethereum
       */
      chrome.scripting.executeScript(
        {
          target: { tabId },
          world: "MAIN",
          func: injectMyWallet //当前文件里的 injectMyWallet 函数整个序列化成字符串
        },
        () => {
          if (chrome.runtime.lastError) {
            console.error(
              "❌ Background script: 注入失败",
              chrome.runtime.lastError
            )
          } else {
            console.log("✅ Background script: myWallet 注入完成")
          }
        }
      )
    }
  })
}

initWallet()
setupMessageListener()
setupScriptInjection()
