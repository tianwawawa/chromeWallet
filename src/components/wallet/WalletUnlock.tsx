// WalletUnlock.tsx
import { useWalletStore } from "@/store/WalletStore"
import { LockOutlined, UnlockOutlined } from "@ant-design/icons"
import { Button, Form, Input, Result } from "antd"
import type { FormProps } from "antd"
import { useState } from "react"

type FieldType = { password: string }

const WalletUnlock = () => {
  const [form] = Form.useForm()
  const { unlockWallet } = useWalletStore()

  const [stage, setStage] = useState<"input" | "loading" | "success" | "error">(
    "input"
  )
  const [errMsg, setErrMsg] = useState("")

  const onFinish: FormProps<FieldType>["onFinish"] = async ({ password }) => {
    setStage("loading")
    const ok = await unlockWallet(password)
    if (ok) {
      setStage("success")
    } else {
      setErrMsg("密码错误，请重新输入")
      setStage("error")
    }
  }

  const onFinishFailed: FormProps<FieldType>["onFinishFailed"] = () => {
    setStage("input")
  }

  // 根据不同阶段展示对应 Result
  if (stage === "success") {
    return (
      <Result
        status="success"
        title="解锁成功！"
        subTitle="即将进入钱包首页…"
        icon={<UnlockOutlined style={{ color: "#52c41a" }} />}
      />
    )
  }

  if (stage === "error") {
    return (
      <Result
        status="error"
        title="解锁失败"
        subTitle={errMsg}
        extra={
          <Button type="primary" onClick={() => setStage("input")}>
            重新输入
          </Button>
        }
      />
    )
  }

  return (
    <div className="min-h-screen p-[24px]">
      <Result
        status="info"
        icon={<LockOutlined />}
        title="欢迎回来"
        subTitle="请输入钱包密码以解锁账户"
        style={{ maxWidth: 400, margin: "0 auto" }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          onFinishFailed={onFinishFailed}
          autoComplete="off">
          <Form.Item
            name="password"
            rules={[
              { required: true, message: "请输入密码" },
              { min: 8, message: "密码长度至少 8 位" }
            ]}>
            <Input.Password placeholder="钱包密码" size="large" />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={stage === "loading"}
              size="large"
              block>
              {stage === "loading" ? "解锁中…" : "解锁钱包"}
            </Button>
          </Form.Item>
        </Form>
      </Result>
    </div>
  )
}

export default WalletUnlock
