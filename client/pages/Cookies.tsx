import { Layout } from "@/components/Layout";
import { useEffect } from "react";

const Cookies = () => {
  useEffect(() => {
    document.title = "Cookie Policy | AUTHΞR";
    window.scrollTo(0, 0);
  }, []);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold font-serif mb-2">Cookie Policy</h1>
        <p className="text-muted-foreground mb-8">Last updated: February 13, 2026</p>

        <div className="prose prose-lg">
          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">What Are Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">
              Cookies are small text files stored on your device when you visit our platform. 
              They help us provide you with a better experience by remembering your preferences 
              and understanding how you use AUTHΞR.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Essential Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">
              These cookies are necessary for the platform to function properly. They enable 
              core features like user authentication, security, and navigation. You cannot 
              opt out of essential cookies.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Analytics Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">
              We use analytics cookies to understand how visitors interact with AUTHΞR. 
              This helps us improve the platform and create a better reading and writing experience.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Preference Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">
              These cookies remember your settings and preferences, such as your chosen theme 
              (light/dark mode), language, and reading preferences.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Managing Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">
              You can control and manage cookies through your browser settings. Please note 
              that disabling certain cookies may affect the functionality of the platform.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
            <p className="text-muted-foreground leading-relaxed">
              If you have questions about our cookie policy, please contact us at{" "}
              <a href="mailto:privacy@auther.app" className="text-accent hover:underline">
                privacy@auther.app
              </a>.
            </p>
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default Cookies;
