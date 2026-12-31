import { LoginForm } from "@/components/login-form";
import { storeConfig } from "@/lib/config";

export const metadata = { title: "دخول لوحة التحكم — متجر لقطة" };

export default function LoginPage() {
  return (
    <div className="loginwrap">
      <div className="logincard">
        <h1>لوحة تحكم {storeConfig.name}</h1>
        <p>الدخول للأدمن بس. الأوردرات والمنتجات محمية بصلاحيات على مستوى الداتابيز.</p>
        <LoginForm />
      </div>
    </div>
  );
}
