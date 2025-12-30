import { useState } from "react";
import { useLocation, Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CheckCircle2, AlertCircle, Mail } from "lucide-react";

export default function VerifyPage() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const email = searchParams.get("email") || "email của bạn";

  const [verificationCode, setVerificationCode] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, verificationCode }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Xác thực thất bại.");
      }
      setIsSuccess(true);
      setTimeout(() => setLocation("/login"), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-900 via-slate-800 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-teal-500/10 to-cyan-500/10 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2"></div>

      <div className="w-full max-w-md z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 mb-4 shadow-xl">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Xác thực Email</h1>
          <p className="text-slate-400">Bước cuối cùng để hoàn tất đăng ký</p>
        </div>

        {/* Form Card */}
        {!isSuccess ? (
          <div className="bg-gradient-to-b from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/50 shadow-2xl">
            <div className="mb-6 p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
              <p className="text-sm text-slate-300">
                Chúng tôi đã gửi một mã 6 chữ số đến <strong className="text-cyan-300">{email}</strong>. Vui lòng nhập mã vào ô bên dưới để hoàn tất đăng ký.
              </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-6">
              {/* Verification Code Field */}
              <div className="space-y-2">
                <Label htmlFor="code" className="text-slate-300 font-medium">
                  Mã xác thực
                </Label>
                <Input
                  id="code"
                  type="text"
                  inputMode="numeric"
                  placeholder="------"
                  maxLength="6"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                  className="text-center text-4xl tracking-[0.5em] font-bold bg-slate-700/50 border-slate-600 text-white placeholder-slate-500 focus:border-cyan-500 focus:ring-cyan-500/30 h-14"
                  required
                />
                <p className="text-xs text-slate-500 text-center">Nhập 6 chữ số từ email</p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isLoading || verificationCode.length !== 6}
                className="w-full h-11 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                {isLoading ? "Đang xử lý..." : "Xác thực"}
              </Button>

              {/* Resend Link */}
              <p className="text-center text-slate-400 text-sm">
                Không nhận được mã?{" "}
                <button
                  type="button"
                  className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
                  onClick={() => {
                    alert("Chức năng gửi lại mã sẽ được triển khai");
                  }}
                >
                  Gửi lại
                </button>
              </p>
            </form>
          </div>
        ) : (
          /* Success Message */
          <div className="bg-gradient-to-b from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/50 shadow-2xl text-center">
            <div className="mb-6 flex justify-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-xl animate-pulse">
                <CheckCircle2 className="w-10 h-10 text-white" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Xác thực thành công!</h2>
            <p className="text-slate-400 mb-6">Tài khoản của bạn đã được tạo. Chuyển hướng đến trang đăng nhập...</p>
            <div className="flex justify-center">
              <div className="inline-flex items-center gap-2 text-cyan-400">
                <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce"></div>
                <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: "0.2s" }}></div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Link */}
        {!isSuccess && (
          <p className="text-center text-slate-500 text-sm mt-6">
            Quay lại{" "}
            <Link href="/login" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
              đăng nhập
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}