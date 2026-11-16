import { FcGoogle } from "react-icons/fc";
import Link from "next/link";
import FieldWrap from "../components/ui/fieldWrap";
import SignFormHeader from "../components/SignFormHeader";

function LoginForm() {
  return (
    <div className="flex flex-col justify-center  min-h-dvh font-unbounded pr-16 pl-6 pt-20">
      <SignFormHeader />
      <div className="space-y-2 mb-10">
        <h2 className=" text-4xl">Log in to Setled </h2>
        <p className="text-sm text-muted">
          Pick up where your invoices left off.
        </p>
      </div>
      <button className="flex justify-center items-center gap-4 border border-border w-full p-3 cursor-pointer hover:bg-border/20 transition-all duration-200 ease-in-out">
        <FcGoogle size={25} />
        <span>Continue with Google</span>
      </button>
      <div className="divider" role="separator">
        <span className="text-sm text-white/70">or use email</span>
      </div>

      <form noValidate className="space-y-3">
        <FieldWrap id="email" label="email">
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            placeholder="please enter your email"
            spellCheck={false}
            className="border border-border p-4 text-sm outline-0 text-muted"
          />
        </FieldWrap>

        <FieldWrap id="password" label="password">
          <input
            type="password "
            placeholder="please enter your password"
            className="border border-border p-4 text-sm outline-0 text-muted"
          />
        </FieldWrap>

        <div className="text-end text-muted text-sm font-bricolage hover:text-white ">
          <Link href="/">forget password ?</Link>
        </div>

        <button className="bg-primary p-3 w-full mt-2 cursor-pointer transition-all duration-150 hover:bg-primary/90">
          Next
        </button>
      </form>

      <div className="text-center mt-6 text-muted text-sm">
        <p>
          Don&apos;t have an account yet ?&nbsp;
          <span className="text-white/80 underline underline-offset-4">
            <Link href="/signup">Sign Up</Link>
          </span>
        </p>
      </div>

      <div className="font-unbounded text-xl text-center mt-20 text-muted ">
        Sett<span className="text-primary">✓</span>ed
      </div>
    </div>
  );
}

export default LoginForm;
