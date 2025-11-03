import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { login } from "@/services/loginService";
import * as yup from "yup";
import validator from "validator";

// Types
type FormValues = {
  email: string;
  password: string;
};

type FormErrors = {
  email?: string;
  password?: string;
};

// Validation Schema
const loginSchema = yup.object().shape({
  email: yup
    .string()
    .required("Email is required")
    .test("is-valid-email", "Please enter a valid email", (value) =>
      validator.isEmail(value)
    ),
  password: yup.string().required("Password is required"),
});

// Components
const InputField = ({
                      icon: Icon,
                      type,
                      name,
                      placeholder,
                      error,
                      ...props
                    }: {
  icon: React.ComponentType<{ className?: string }>;
  type: string;
  name: string;
  placeholder: string;
  error?: string;
}) => (
  <div className="relative">
    <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-300" />
    <input
      type={type}
      name={name}
      placeholder={placeholder}
      className={`w-full bg-white/20 border ${
        error ? "border-red-500" : "border-purple-400/30"
      } rounded-lg py-3 pl-12 pr-4 text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent`}
      {...props}
    />
    {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
  </div>
);

const SubmitButton = ({ isLoading }: { isLoading: boolean }) => (
  <button
    type="submit"
    disabled={isLoading}
    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition duration-300 ease-in-out flex items-center justify-center disabled:opacity-70"
  >
    {isLoading ? (
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white" />
    ) : (
      "Entrar"
    )}
  </button>
);

const SignUpPrompt = ({ navigate }: { navigate: (path: string) => void }) => (
  <div className="mt-6 text-center">
    <p className="text-purple-200">Don't have an account?</p>
    <button
      type="button"
      onClick={() => navigate("/signup")}
      className="inline-block mt-2 px-6 py-2 bg-white/20 text-white font-semibold rounded-full shadow-md hover:bg-white/30 transition duration-300 ease-in-out"
    >
      Create Account
    </button>
  </div>
);

const LoginForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setErrors({});

    const formData = new FormData(event.currentTarget);
    const formValues: FormValues = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    };

    try {
      await loginSchema.validate(formValues, { abortEarly: false });
      await handleLogin(formValues);
    } catch (error: any) {
      handleErrors(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (values: FormValues) => {
    try {
      const response = await login(values.email, values.password);

      if (response.status === "ATIVO") {
        showSuccessToast(response.message || "Login Success!");
        setTimeout(() => {
          navigate("/");
        }, 3000);
      } else {
        showErrorToast(response.message || "Error Login.");
      }
    } catch (error: any) {
      handleServerError(error);
    }
  };

  const handleErrors = (error: unknown) => {
    if (error instanceof yup.ValidationError) {
      const errorMessages: FormErrors = {};
      error.inner.forEach((err) => {
        if (err.path) {
          errorMessages[err.path as keyof FormErrors] = err.message;
        }
      });
      setErrors(errorMessages);
    } else if (error instanceof Error) {
      handleServerError(error);
    }
  };

  const handleServerError = (error: Error) => {
    const isNetworkError = error.message === "Network Error";
    showErrorToast(
      isNetworkError
        ? "The server is currently unavailable. Please try again later."
        : "The server did not respond. Please try again later.",
      isNetworkError ? "Server Unavailable" : "Server Error!"
    );
    console.error("Error:", error);
  };

  const showSuccessToast = (description: string) => {
    toast({
      title: "Success!",
      description,
      duration: 3000,
    });
  };

  const showErrorToast = (description: string, title = "Error!") => {
    toast({
      variant: "destructive",
      title,
      description,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-black flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Welcome</h1>
          <p className="text-purple-200">Log in to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          <InputField
            icon={Mail}
            type="email"
            name="email"
            placeholder="Email"
            error={errors.email}
          />

          <InputField
            icon={Lock}
            type="password"
            name="password"
            placeholder="Senha"
            error={errors.password}
          />

          <SubmitButton isLoading={isLoading} />
          <SignUpPrompt navigate={navigate} />
        </form>
      </div>
    </div>
  );
};

export default LoginForm;