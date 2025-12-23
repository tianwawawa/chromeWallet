import { useWalletStore } from "@/store/WalletStore"
import { LogoutOutlined } from "@ant-design/icons"
import { Avatar, Button, Tabs } from "antd"
import type { TabsProps } from "antd"
import { useState } from "react"

import Accounts from "./components/Accounts"
import Addcurrencies from "./components/Addcurrencies"
import NetworksManager from "./components/NetworksManager"
import Overview from "./components/Overview"
import SendTransaction from "./components/SendTransaction"

const Walletdashboard = () => {
  const { lockWallet, currentAccount } = useWalletStore()
  const [activeKey, setActiveKey] = useState("overview")
  const onChange = (key: string) => {
    setActiveKey(key)
  }
  const tabItems: TabsProps["items"] = [
    {
      key: "overview",
      label: "总览",
      children: <Overview onChange={onChange} />
    },
    {
      key: "accounts",
      label: "账户",
      children: <Accounts />
    },
    {
      key: "networks",
      label: "网络",
      children: <NetworksManager />
    },
    {
      key: "tokens",
      label: "代币",
      children: <Addcurrencies />
    },
    {
      key: "send",
      label: "转账",
      children: <SendTransaction />
    }
  ]

  return (
    <div className="p-2">
      {/* 头部 */}
      <div className="grid grid-flow-col grid-rows-2 items-center h-[46px]">
        <Avatar
          className="row-span-2"
          style={{ backgroundColor: "#00a2ae", verticalAlign: "middle" }}
          size="large">
          NewWallet
        </Avatar>
        <p className="font-serif text-lg font-semibold col-span-4">NewWallet</p>
        <p className="col-span-4 text-gray-500">{currentAccount.name}</p>
        <Button
          className="ml-40 mt-[24px]"
          type="text"
          onClick={lockWallet}
          icon={<LogoutOutlined width={100} />}
        />
      </div>
      <div className="mt-4 min-h-screen">
        <Tabs
          tabBarGutter={40}
          centered
          activeKey={activeKey}
          size="middle"
          defaultActiveKey="overview"
          items={tabItems}
          onChange={onChange}
        />
      </div>
    </div>
  )
}
export default Walletdashboard
