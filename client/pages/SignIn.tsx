import { SignIn } from "@clerk/clerk-react";

export default function SignInPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif font-bold text-foreground mb-2">
            Welcome to AUTHΞR
          </h1>
          <p className="text-muted-foreground">
            Sign in to continue your creative journey
          </p>
        </div>
        <SignIn 
          routing="path"
          path="/sign-in"
          signUpUrl="/sign-up"
          afterSignInUrl="/dashboard"
          appearance={{
            elements: {
              rootBox: "mx-auto",
              card: "bg-card border border-border shadow-lg rounded-xl",
              headerTitle: "text-foreground font-serif",
              headerSubtitle: "text-muted-foreground",
              socialButtonsBlockButton: "border-border hover:bg-secondary",
              formButtonPrimary: "bg-accent hover:bg-accent/90 text-accent-foreground",
              footerActionLink: "text-accent hover:text-accent/90",
              formFieldInput: "border-border focus:border-accent",
              identityPreviewText: "text-foreground",
              identityPreviewEditButton: "text-accent",
            },
          }}
        />
      </div>
    </div>
  );
}
