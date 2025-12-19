// 先 new 一个 client，再用 Provider 包一圈，后面随便哪个组件都能无痛拿远程数据。
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useState } from "react"
// 用浏览器的 history API 偷偷改地址栏，不刷新页面，再根据地址匹配 React 组件树
// Routes 遍历其子元素 Route，拿 path 跟当前 pathname 做 minimatch：
import { createBrowserRouter, RouterProvider } from "react-router"

import Index from "./pages/index"
import NotFound from "./pages/NotFound"

import "./style.css"

const queryClient = new QueryClient()
const router = createBrowserRouter([
  {
    path: "/popup.html",
    element: (
      <div className="w-[400px]">
        <Index />
      </div>
    )
  },
  {
    path: "*",
    element: (
      <div>
        <NotFound />
      </div>
    )
  }
])
function IndexPopup() {
  const [data, setData] = useState("")

  return (
    <>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </>
  )
}

export default IndexPopup
