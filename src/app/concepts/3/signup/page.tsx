import type { Metadata } from "next";
import { Line, mono, Stop, stopTitle } from "../_ui/line";
import { SignupForm } from "../_ui/SignupForm";

export const metadata: Metadata = { title: "Sign up free", robots: { index: false, follow: false } };

export default function Signup() {
  return (
    <div className="space-y-8 pt-8 sm:pt-14">
      <header className="space-y-4">
        <p className={`${mono} text-t-muted`}>Free account</p>
        <h1 className="text-[clamp(3rem,15vw,7rem)] leading-[0.88] font-black tracking-[-0.045em]">Keep your line.</h1>
        <p className="max-w-[36rem] text-[1.125rem] leading-snug sm:text-[1.3rem]">An account remembers where you are on each trip and everything the planner told you.</p>
      </header>
      <Line label="What an account keeps">
        <Stop first>
          <p className={`${mono} text-t-muted`}>Saved</p>
          <p className={stopTitle}>Your place on every line</p>
          <p className="text-[15px] text-t-muted">Open a guide on any device and carry on from the stop you left.</p>
        </Stop>
        <Stop>
          <p className={`${mono} text-t-muted`}>Saved</p>
          <p className={stopTitle}>Every conversation with the planner</p>
          <p className="text-[15px] text-t-muted">After your first free conversation, an account keeps the planner open.</p>
        </Stop>
        <Stop last mark="here">
          <p className={`${mono} text-t-muted`}>You are here</p>
          <SignupForm />
        </Stop>
      </Line>
    </div>
  );
}
