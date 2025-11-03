import React from "react";
import {User} from "lucide-react";
import {useToast} from "@/components/ui/use-toast";
import {useNavigate} from "react-router-dom";
import {signUp, SignUpResponse} from "@/services/signUpService.ts";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import * as yup from "yup";
import {isEmail} from "validator";
import parsePhoneNumberFromString from "libphonenumber-js";

const schema = yup.object({
  name: yup.string().required("Name is required"),
  email: yup.string()
    .required("Email is required")
    .test("is-valid-email", "Invalid email address", (value) => isEmail(value || "")),
  phone: yup.string()
    .required("Phone is required")
    .test("is-valid-phone", "Invalid phone number", (value) => {
        if (!value) return false;

        const phoneNumber = parsePhoneNumberFromString(value);
        return phoneNumber?.isValid() || false;
      }
    ),
  password: yup.string()
    .required("Password is required")
    .min(8, "Password must be at least 8 characters")
});

type FormData = yup.InferType<typeof schema>;

const SignUpForm = () => {
  const {toast} = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: {errors, isSubmitting}
  } = useForm<FormData>({
    resolver: yupResolver(schema)
  });

  const onSubmit = async (data: FormData) => {
    try {
      const signUpData = {
        ...data,
        password_hash: data.password, // Map password to password_hash
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const response = await signUp(signUpData);

      if (response.status === "success") {
        toast({
          title: "Success!",
          description: "Account successfully created!",
          duration: 3000,
        });

        navigate("/login");

        return;
      }

      handleErrorResponse(response);

    } catch (error) {
      handleUnexpectedError(error);
    }
  };

  const handleErrorResponse = (response: SignUpResponse) => {
    if (response.status === "Failed, same email") {
      toast({
        variant: "destructive",
        title: "Email Already Exists!",
        description: response.message || "The email is already registered.",
      });
    } else {
      toast({
        variant: "destructive",
        title: "Error!",
        description: response.message || "Failed to create account.",
      });
    }
  };

  const handleUnexpectedError = (error: unknown) => {
    console.error("Error:", error);
    toast({
      variant: "destructive",
      title: "Error!",
      description: error instanceof Error
        ? error.message
        : "Server connection error.",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-black flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-xl">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <User className="w-12 h-12 text-white"/>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">User Registration</h2>
          <p className="text-purple-200">Fill in the fields to create your account</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-white font-semibold mb-1">Full Name:</label>
            <input
              type="text"
              {...register("name")}
              placeholder="Enter your name"
              className="w-full bg-white/20 border border-purple-400/30 rounded-lg py-3 px-4 text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-white font-semibold mb-1">Phone:</label>
            <input
              type="tel"
              {...register("phone")}
              placeholder="Enter your phone number (e.g., +1234567890)"
              className="w-full bg-white/20 border border-purple-400/30 rounded-lg py-3 px-4 text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            {errors.phone && <p className="mt-1 text-sm text-red-400">{errors.phone.message}</p>}
          </div>

          <div>
            <label className="block text-white font-semibold mb-1">Email:</label>
            <input
              type="email"
              {...register("email")}
              placeholder="Enter your email"
              className="w-full bg-white/20 border border-purple-400/30 rounded-lg py-3 px-4 text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-white font-semibold mb-1">Password:</label>
            <input
              type="password"
              {...register("password")}
              placeholder="Enter your password (min 8 characters)"
              className="w-full bg-white/20 border border-purple-400/30 rounded-lg py-3 px-4 text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            {errors.password && <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-lg transition duration-300 ease-in-out flex items-center justify-center disabled:opacity-70"
          >
            {isSubmitting ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"/>
            ) : (
              "Register"
            )}
          </button>

          <p className="text-center text-purple-200 mt-4">
            Already have an account?{" "}
            <a href="/login" className="text-purple-400 hover:underline">
              Log in
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};

export default SignUpForm;