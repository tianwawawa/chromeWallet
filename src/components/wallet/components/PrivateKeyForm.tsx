import { Button, Form, Input, message, Tabs, Typography } from "antd"
import type { FormProps, TabsProps } from "antd"
import { useState } from "react"

type FieldType = {
  privateKey?: string
  password?: string
}
const PrivateKeyForm = ({ importPrivateKey, messageApi }) => {
  const [form] = Form.useForm()
  const [createLoading, setCreateLoading] = useState(false)
  const onFinish: FormProps<FieldType>["onFinish"] = async (values) => {
    setCreateLoading(true)
    console.log("onFinish1", values)
    const { privateKey, password } = values
    try {
      const account = await importPrivateKey(privateKey.trim(), password)
      console.log("account", account)
      messageApi.open({
        type: "success",
        content: "私钥导入成功"
      })
    } catch (error) {
      messageApi.open({
        type: "error",
        content: "私钥无效或其他错误"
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
      name="private"
      form={form}
      labelCol={{ span: 6 }}
      wrapperCol={{ span: 16 }}
      style={{ maxWidth: 600 }}
      initialValues={{ remember: true }}
      onFinish={onFinish}
      onFinishFailed={onFinishFailed}
      autoComplete="off">
      <Form.Item<FieldType>
        label="私钥"
        name="privateKey"
        rules={[{ required: true, message: "请输入私钥!" }]}>
        <Input.TextArea
          placeholder="输入私钥 (0x开头的64位十六进制字符)"
          rows={4}
        />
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
          导入私钥
        </Button>
      </Form.Item>
    </Form>
  )
}

export default PrivateKeyForm
