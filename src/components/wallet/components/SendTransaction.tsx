import useWalletBalance from "@/hooks/useWalletBalance"
import { useWalletStore } from "@/store/WalletStore"
import { type Token } from "@/types/wallet"
import { CheckCircleOutlined } from "@ant-design/icons"
import { Button, Form, Input, message, Result, Select, Space } from "antd"
import type { FormProps } from "antd"
import AES from "crypto-js/aes"
import encUtf8 from "crypto-js/enc-utf8"
import { Contract, parseEther, parseUnits, Wallet } from "ethers"
import { useEffect, useState } from "react"

import ConfirmTransactionModal from "./ConfirmTransactionModal"

type FieldType = {
  type: string
  to: string
  amount: string
  gasPrice: string
  gasLimit: string
}
const SendTransaction = () => {
  const [form] = Form.useForm<FieldType>()
  const [createLoading, setCreateLoading] = useState(false)
  const {
    tokens,
    currentAccount,
    isValidPassword,
    getProvider,
    accounts,
    currentNetwork
  } = useWalletStore()
  const { ethBalance, fetchEthBalance, fetchTokenBalance } = useWalletBalance()
  const [options, setOptions] = useState([])
  const [visible, setVisible] = useState(false)
  const [messageApi, contextHolder] = message.useMessage()
  const [txHash, setTxHash] = useState<string | null>(null)
  //当前代币
  const [currentToken, setCurrentToken] = useState<Token | any>({ type: "ETH" })

  useEffect(() => {
    const values = tokens.map((token) => {
      return {
        label: token.symbol + "(" + token.type + ")",
        value: token.address
      }
    })
    setOptions([...values, { label: "ETH", value: "ETH" }])
  }, [])
  useEffect(() => {
    if (tokens) {
      const currentBalance = tokens.find(
        (i) => i.address === currentToken?.address
      )
      form.setFieldValue(
        "amount",
        currentToken.type === "ETH" ? ethBalance : currentBalance?.balance
      )
    }
  }, [tokens])

  const onFinish: FormProps["onFinish"] = async (values) => {
    console.log(form.getFieldsValue())
    handleConfirmVisible()
  }

  const onFinishFailed: FormProps["onFinishFailed"] = (errorInfo) => {
    console.log("Failed:", errorInfo)
  }

  const handleConfirmVisible = () => {
    setVisible(!visible)
    setCreateLoading(false)
  }

  // 确认交易
  const handleConfirm = async (values) => {
    if (!isValidPassword(values.password)) {
      messageApi.error("密码错误")
      return
    }
    const { to, amount, gasPrice, gasLimit } = form.getFieldsValue()
    try {
      const provider = getProvider()
      if (!provider) {
        return message
      }
      setCreateLoading(true)
      const decryptedPrivateKey = AES.decrypt(
        currentAccount.privateKey,
        values.password
      ).toString(encUtf8)
      const wallet = new Wallet(decryptedPrivateKey, provider)
      let tx
      if (currentToken.type === "ETH") {
        tx = await wallet.sendTransaction({
          to: to,
          value: parseEther(amount),
          gasLimit: gasLimit,
          gasPrice: gasPrice
        })
      } else {
        const tokenAddress = currentToken.address
        if (currentToken.type === "ERC20") {
          const erc20Abi = [
            "function transfer(address to, uint256 amount) returns (bool)"
          ]
          const contract = new Contract(tokenAddress, erc20Abi, wallet)
          const parseAmount = parseUnits(amount, currentToken.decimals)
          console.log("parseAmount", typeof gasLimit, typeof gasPrice)
          tx = await contract.transfer(to, parseAmount, {
            gasLimit: gasLimit.toString() || "60000",
            gasPrice: parseUnits(gasPrice.toString() || "20", 9)
          })
        } else if (currentToken.type === "ERC721") {
          const erc721Abi = [
            "function safeTransferFrom(address from, address to, uint256 tokenId)"
          ]
          const contract = new Contract(tokenAddress, erc721Abi, wallet)
          tx = await contract.safeTransferFrom(
            currentAccount.address,
            to,
            amount,
            {
              gasLimit: gasLimit || "100000",
              gasPrice: parseUnits(gasPrice || "20", 9)
            }
          )
        }
      }
      if (tx) {
        setTxHash(tx.hash)
        messageApi.success("交易已经发送")
        await tx.wait()
        messageApi.success("交易成功")
        handleConfirmVisible()
      }
    } catch (error) {
      console.log("error", error)
      messageApi.error("交易失败")
    } finally {
      setCreateLoading(false)
    }
  }

  const getAllToken = async () => {
    try {
      if (currentToken.type === "ETH") {
        await fetchEthBalance()
      } else {
        const chooseToken = tokens.find(
          (i) => i.address === currentToken.address
        )
        await fetchTokenBalance(chooseToken)
      }
    } catch (error) {}
  }

  const currentBalance = () => {
    return currentToken.type === "ETH"
      ? ethBalance
      : tokens.find((i) => i.address === currentToken.address)?.balance
  }

  const creatNew = () => {
    form.resetFields()
    setTxHash(null)
  }

  return (
    <div>
      {contextHolder}
      <h2>发送交易</h2>
      {txHash ? (
        <>
          <Button onClick={creatNew} className="float-right mt-[-45px]">
            新建交易
          </Button>
          <Result
            icon={<CheckCircleOutlined />}
            className="border-gray-200 rounded-md border-solid border-1"
            title={
              <>
                <h4 className="text-lg font-medium mb-2 text-green-500">
                  交易已发送
                </h4>
                <p className="text-muted-foreground mb-4 text-xs text-gray-500">
                  您的交易正在被处理中
                </p>
              </>
            }
            extra={
              currentNetwork.blockExplorerUrl && (
                <Button
                  className="mt-4"
                  onClick={() =>
                    window.open(
                      `${currentNetwork.blockExplorerUrl}/tx/${txHash}`,
                      "_blank"
                    )
                  }>
                  在区块浏览器中查看
                </Button>
              )
            }
          />
        </>
      ) : (
        <>
          <h3>发送{currentToken?.symbol || "ETH "}</h3>
          <Form
            name="create"
            form={form}
            labelCol={{ span: 6 }}
            wrapperCol={{ span: 16 }}
            style={{ maxWidth: 600 }}
            initialValues={{
              type: "ETH",
              to: "",
              amount: 0.0,
              gasPrice: 20,
              gasLimit: 21000
            }}
            onFinish={onFinish}
            onFinishFailed={onFinishFailed}
            autoComplete="off">
            <Form.Item
              name="type"
              label="代币类型"
              rules={[{ required: true }]}>
              <Select
                allowClear
                onChange={(v) => {
                  if (v !== "ETH") {
                    const findToken = tokens.find((i) => i.address === v)
                    setCurrentToken(findToken)
                  } else {
                    setCurrentToken({
                      type: "ETH"
                    })
                  }
                }}
                placeholder="请选择代币类型"
                options={options}
              />
            </Form.Item>

            <Form.Item
              label="接收地址"
              name="to"
              rules={[{ required: true, message: "请输入接收地址" }]}>
              <Input placeholder="0x..." />
            </Form.Item>

            <Form.Item
              extra={"余额" + currentBalance()}
              label={currentToken.type === "ERC721" ? "Token ID" : "金额"}>
              <Space className="flex items-start">
                <Form.Item
                  dependencies={["type"]}
                  name="amount"
                  rules={[
                    { required: true, message: "请输入" },
                    {
                      validator: (_, value) => {
                        if (value > currentBalance()) {
                          return Promise.reject("余额不足")
                        }
                        return Promise.resolve()
                      }
                    }
                  ]}>
                  <Input />
                </Form.Item>

                {currentToken.type !== "ERC721" ? (
                  <Button
                    type="primary"
                    onClick={() => {
                      getAllToken()
                    }}>
                    全部
                  </Button>
                ) : null}
              </Space>
            </Form.Item>

            <Form.Item
              label="Gas Limit"
              name="gasLimit"
              rules={[{ required: true, message: "请输入" }]}>
              <Input className="w-full" />
            </Form.Item>

            <Form.Item
              label="Gas Price (Gwei)"
              name="gasPrice"
              rules={[{ required: true, message: "请输入" }]}>
              <Input className="w-full" />
            </Form.Item>

            <Form.Item label={null} labelCol={{ span: 0 }}>
              <Button type="primary" className="w-full" htmlType="submit">
                发送交易
              </Button>
            </Form.Item>
          </Form>
          <ConfirmTransactionModal
            visible={visible}
            values={{
              ...form.getFieldsValue(),
              currentNetwork,
              from: currentAccount.address,
              symbol: currentToken?.symbol || "ETH "
            }}
            handleConfirmVisible={handleConfirmVisible}
            handleConfirm={handleConfirm}
            loading={createLoading}
          />
        </>
      )}
    </div>
  )
}

export default SendTransaction
