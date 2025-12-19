import { Button, Form, Input, message, Tabs, Typography } from "antd"
import type { FormProps, TabsProps } from "antd"
import { useState } from "react"

type FieldType = {
  mnemonic?: string
  password?: string
}
const ImportForm = ({ importWallet, messageApi }) => {
  const [form] = Form.useForm()
  const [createLoading, setCreateLoading] = useState(false)
  const onFinish: FormProps<FieldType>["onFinish"] = async (values) => {
    setCreateLoading(true)
    console.log("onFinish1", values)
    const { mnemonic, password } = values
    try {
      const account = await importWallet(mnemonic.trim(), password)
      console.log("account", account)
      messageApi.open({
        type: "success",
        content: "导入钱包成功"
      })
    } catch (error) {
      messageApi.open({
        type: "error",
        content: "助记词无效或其他错误"
      })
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
      name="import"
      form={form}
      labelCol={{ span: 6 }}
      wrapperCol={{ span: 16 }}
      style={{ maxWidth: 600 }}
      initialValues={{ remember: true }}
      onFinish={onFinish}
      onFinishFailed={onFinishFailed}
      autoComplete="off">
      <Form.Item<FieldType>
        label="助记词"
        name="mnemonic"
        rules={[{ required: true, message: "请输入助记词!" }]}>
        <Input.TextArea placeholder="输入12或24个助记词，用空格分隔" rows={4} />
      </Form.Item>

      <Form.Item<FieldType>
        label="密码"
        name="password"
        rules={[
          { required: true, message: "请输入密码!" },
          { min: 8, message: "密码长度至少8位" }
        ]}>
        <Input.Password />
      </Form.Item>
      <Form.Item label={null}>
        <Button type="primary" htmlType="submit" loading={createLoading}>
          导入钱包
        </Button>
      </Form.Item>
    </Form>
  )
}

export default ImportForm
