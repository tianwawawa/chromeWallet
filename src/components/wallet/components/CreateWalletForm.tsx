import { Button, Form, Input, message, Tabs, Typography } from "antd"
import type { FormProps, TabsProps } from "antd"
import { useState } from "react"

type FieldType = {
  confirmPassword?: string
  password?: string
  remember?: string
}
const CreateWalletForm = ({ createWallet, messageApi }) => {
  const [form] = Form.useForm()
  const [createLoading, setCreateLoading] = useState(false)
  const [mnemonic, setMnemonic] = useState("")
  const onFinish: FormProps<FieldType>["onFinish"] = async (values) => {
    setCreateLoading(true)
    console.log("onFinish1")
    try {
      const { mnemonic: newMnemonic } = await createWallet(
        form.getFieldValue("password")
      )
      console.log("onFinish2", newMnemonic)
      setMnemonic(newMnemonic)
      console.log("newMnemonic:", newMnemonic)
      messageApi.open({
        type: "success",
        content: "创建钱包成功"
      })
    } catch (error) {
    } finally {
      setCreateLoading(false)
    }
  }

  const onFinishFailed: FormProps<FieldType>["onFinishFailed"] = (
    errorInfo
  ) => {
    console.log("Failed:", errorInfo)
  }
  return (
    <Form
      name="create"
      form={form}
      labelCol={{ span: 6 }}
      wrapperCol={{ span: 16 }}
      style={{ maxWidth: 600 }}
      initialValues={{ remember: true }}
      onFinish={onFinish}
      onFinishFailed={onFinishFailed}
      autoComplete="off">
      <Form.Item<FieldType>
        label="设置密码"
        name="password"
        rules={[
          { required: true, message: "请输入密码!" },
          { min: 8, message: "密码长度至少8位" }
        ]}>
        <Input.Password />
      </Form.Item>

      <Form.Item<FieldType>
        label="确认密码"
        name="confirmPassword"
        rules={[
          { required: true, message: "请确认密码!" },
          { min: 8, message: "密码长度至少8位" },
          {
            validator: (_, value) => {
              console.log(value, form.getFieldValue("password"))
              if (value !== form.getFieldValue("password")) {
                return Promise.reject("两次输入的密码不一致")
              }
              return Promise.resolve()
            }
          }
        ]}>
        <Input.Password />
      </Form.Item>
      {mnemonic && (
        <Form.Item label={null} className="ml-[-96px]">
          <span>助记词 (请安全保存)</span>
          <Typography.Paragraph copyable className="text-pretty w-[300px]">
            {mnemonic}
          </Typography.Paragraph>
        </Form.Item>
      )}
      <Form.Item label={null}>
        <Button type="primary" htmlType="submit" loading={createLoading}>
          创建钱包
        </Button>
      </Form.Item>
    </Form>
  )
}

export default CreateWalletForm
