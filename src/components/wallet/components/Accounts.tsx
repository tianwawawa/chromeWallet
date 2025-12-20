import { useWalletStore } from "@/store/WalletStore"
import { KeyOutlined } from "@ant-design/icons"
import { Button, Card, message, Typography } from "antd"
import { useState } from "react"

import ImportPrivateKeyModal from "./ImportPrivateKeyModal"
import NewAccountModal from "./NewAccountModal"

const Accounts = () => {
  const [newAccountVisible, setNewAccountVisible] = useState(false)
  const [privateKeyModalVisible, setPrivateKeyModalVisible] = useState(false)
  const [messageApi, contextHolder] = message.useMessage()
  const {
    accounts,
    currentAccount,
    updateAccountName,
    createAccount,
    isValidPassword,
    switchAccount,
    importPrivateKey
  } = useWalletStore()

  const setEditableStr = (value: string) => {
    updateAccountName(currentAccount.address, value)
    messageApi.success("修改成功")
  }
  const handleAccountVisible = () => {
    setNewAccountVisible(!newAccountVisible)
  }
  const handleCreateAccount = async (values) => {
    if (!isValidPassword(values.password)) {
      messageApi.error("密码错误")
      return
    }
    try {
      await createAccount(values.name)
      handleAccountVisible()
    } catch (error) {
      messageApi.error("创建失败")
    }
  }

  const handlePrivateKeyVisible = () => {
    setPrivateKeyModalVisible(!privateKeyModalVisible)
  }

  const handleImportPrivateKey = async (values) => {
    console.log("values", values)
    if (!isValidPassword(values.password)) {
      messageApi.error("密码错误")
      return
    }
    try {
      await importPrivateKey(values.privateKey, values.password, values.name)
      handlePrivateKeyVisible()
    } catch (error) {
      messageApi.error("导入失败")
    }
  }

  return (
    <div className="min-h-screen">
      {contextHolder}
      <div className="flex flex-row justify-between items-center">
        <p>账户管理</p>
        <div className="space-x-2">
          <Button onClick={handleAccountVisible} className="w-[45%]">
            +&nbsp;&nbsp;&nbsp;创建账户
          </Button>
          <Button
            onClick={handlePrivateKeyVisible}
            className="w-[45%]"
            icon={<KeyOutlined className="-rotate-45 pb-1" />}>
            导入私钥
          </Button>
        </div>
      </div>
      {accounts.map((account) => {
        return (
          <Card
            hoverable
            onClick={() => {
              switchAccount(account.address)
            }}
            key={account.address}
            className="mb-2">
            <div className="flex items-center justify-between">
              <div>
                <Typography.Paragraph
                  editable={{ onChange: setEditableStr }}
                  className="w-[200px]">
                  {account.name}
                </Typography.Paragraph>
                <p
                  className="text-ellipsis overflow-x-clip overflow-y-visible
 w-[200px] text-gray-400 size-[10px]">
                  {account.address}
                </p>
              </div>
              {account.address === currentAccount.address && <p>当前账户</p>}
            </div>
          </Card>
        )
      })}
      <NewAccountModal
        visible={newAccountVisible}
        handleCreateAccount={handleCreateAccount}
        handleAccountVisible={handleAccountVisible}
      />
      <ImportPrivateKeyModal
        visible={privateKeyModalVisible}
        handlePrivateKeyVisible={handlePrivateKeyVisible}
        handleImportPrivateKey={handleImportPrivateKey}
      />
    </div>
  )
}

export default Accounts
