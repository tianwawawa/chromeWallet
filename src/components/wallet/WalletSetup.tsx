import { useWalletStore } from "@/store/WalletStore"
import { Button, Form, Input, message, Tabs, Typography } from "antd"
import type { FormProps, TabsProps } from "antd"
import { useState } from "react"

import CreateWalletForm from "./components/CreateWalletForm"
import ImportForm from "./components/ImportForm"
import PrivateKeyForm from "./components/PrivateKeyForm"

export const WalletSetup = () => {
  const [messageApi, contextHolder] = message.useMessage()
  const { createWallet, importWallet, importPrivateKey } = useWalletStore()

  //创建钱包
  const items: TabsProps["items"] = [
    {
      key: "create",
      label: "创建钱包",
      children: (
        <CreateWalletForm createWallet={createWallet} messageApi={messageApi} />
      )
    },
    {
      key: "import",
      label: "导入助记词",
      children: (
        <ImportForm importWallet={importWallet} messageApi={messageApi} />
      )
    },
    {
      key: "privatekey",
      label: "导入私钥",
      children: (
        <PrivateKeyForm
          importPrivateKey={importPrivateKey}
          messageApi={messageApi}
        />
      )
    }
  ]
  const onChange = (key: string) => {
    console.log(key)
  }
  return (
    <>
      {contextHolder}
      <div className="min-h-screen flex items-center justify-center p2">
        <div className="max-w-md animate-fade-in">
          <div className="text-center mb-4">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
              CustomWallet
            </h1>
          </div>
          <Tabs
            centered
            defaultActiveKey="create"
            items={items}
            onChange={onChange}
          />
        </div>
      </div>
    </>
  )
}
