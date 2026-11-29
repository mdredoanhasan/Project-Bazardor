"use client";

import { signIn } from "@/app/lib/auth-client";
import {
  Button,
  FieldError,
  Form,
  Input,
  Label,
  TextField,
} from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import GoogleAuthButton from "@/app/component/googleAuthButton";
import GithubAuthButton from "@/app/component/githubAuthButton";

function getSafeCallbackURL(): string {
  const callbackURL = new URLSearchParams(window.location.search).get(
    "callbackURL",
  );

  return callbackURL?.startsWith("/") && !callbackURL.startsWith("//")
    ? callbackURL
    : "/";
}

const SignInPage = () => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const googleAuthErrorRef = useRef<HTMLParagraphElement>(null);
  const githubAuthErrorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    const authError = currentUrl.searchParams.get("authError");
    if (authError === "google") {
      if (googleAuthErrorRef.current) {
        googleAuthErrorRef.current.textContent =
          "Google দিয়ে সাইন ইন করা যায়নি। আবার চেষ্টা করুন।";
        googleAuthErrorRef.current.hidden = false;
      }
    } else if (authError === "github") {
      if (githubAuthErrorRef.current) {
        githubAuthErrorRef.current.textContent =
          "GitHub দিয়ে সাইন ইন করা যায়নি। আবার চেষ্টা করুন।";
        githubAuthErrorRef.current.hidden = false;
      }
    }

    if (authError === "google" || authError === "github") {
      currentUrl.searchParams.delete("authError");
      window.history.replaceState(
        window.history.state,
        "",
        `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`,
      );
    }

    if (currentUrl.searchParams.get("reason") !== "protected-route") {
      return;
    }

    toast.error("পণ্যের বিস্তারিত দেখতে সাইন ইন করুন।");
    currentUrl.searchParams.delete("reason");
    window.history.replaceState(
      window.history.state,
      "",
      `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`,
    );
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: Record<string, string> = {};

    // Convert FormData to plain object
    formData.forEach((value, key) => {
      data[key] = value.toString();
    });

    const safeCallbackURL = getSafeCallbackURL();

    if (!data.email || !data.password) {
      toast.error("ইমেইল ও পাসওয়ার্ড দিন।");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await signIn.email({
        email: data.email,
        password: data.password,
        rememberMe: true,
      });

      if (error) {
        toast.error(error.message ?? "সাইন ইন করা যায়নি।");
        return;
      }

      toast.success("সাইন ইন সফল হয়েছে।");
      router.replace(safeCallbackURL);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "সাইন ইন করা যায়নি।",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const onInvalid = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast.error("ইমেইল ও পাসওয়ার্ড সঠিকভাবে পূরণ করুন।");
  };

  return (
    <div className="auth-page mx-auto w-full max-w-md py-10 text-center">
      <h1 className="text-2xl font-bold">সাইন ইন</h1>
      <p className="mb-6 text-sm text-gray-600">
        বিস্তারিত দাম, বাজার তুলনা ও প্রোফাইল দেখতে অ্যাকাউন্টে ঢুকুন।
      </p>

      <div className="auth-card rounded-3xl border bg-white p-6 text-left">
        <Form
          className="flex flex-col gap-4"
          onSubmit={onSubmit}
          onInvalid={onInvalid}
        >
          <TextField
            isRequired
            name="email"
            type="email"
            validate={(value) => {
              if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)) {
                return "সঠিক ইমেইল দিন";
              }
              return null;
            }}
          >
            <Label>ইমেইল</Label>
            <Input placeholder="you@example.com" />
            <FieldError />
          </TextField>

          <TextField
            isRequired
            minLength={8}
            name="password"
            type="password"
            validate={(value) => {
              if (value.length < 8) {
                return "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে";
              }
              if (!/[A-Z]/.test(value)) {
                return "কমপক্ষে ১টি বড় হাতের অক্ষর দিন";
              }
              if (!/[0-9]/.test(value)) {
                return "কমপক্ষে ১টি সংখ্যা দিন";
              }
              return null;
            }}
          >
            <Label>পাসওয়ার্ড</Label>
            <Input placeholder="কমপক্ষে ৮ অক্ষর" />
            <FieldError />
          </TextField>

          <Button
            type="submit"
            isDisabled={isSubmitting}
            className="w-full bg-green-700 text-white"
          >
            {isSubmitting ? "সাইন ইন হচ্ছে..." : "সাইন ইন"}
          </Button>
        </Form>

        <div className="my-4 flex items-center gap-3 text-xs text-gray-600">
          <div className="h-px flex-1 bg-gray-200" />
          অথবা
          <div className="h-px flex-1 bg-gray-200" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <GoogleAuthButton />
          <GithubAuthButton />
        </div>
        <p
          ref={googleAuthErrorRef}
          role="alert"
          hidden
          className="mt-3 text-sm text-red-600"
        />
        <p
          ref={githubAuthErrorRef}
          role="alert"
          hidden
          className="mt-3 text-sm text-red-600"
        />

        <p className="mt-4 text-center text-sm">
          অ্যাকাউন্ট নেই?{" "}
          <Link href="/sign-up" className="text-green-700 hover:underline">
            সাইন আপ করুন
          </Link>
        </p>
      </div>

      <Link href="/" className="mt-6 inline-block text-sm text-gray-600">
        ← হোম পেজে ফিরে যান
      </Link>
    </div>
  );
};
export default SignInPage;