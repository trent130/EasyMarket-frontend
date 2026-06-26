import './globals.css';
import { Metadata } from 'next';
import ClientWrapper from './components/ClientWrapper';
import Script from 'next/script';
import localFont from 'next/font/local';
import { Bitter } from 'next/font/google';

const bitter = Bitter({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-sans',
  weight: '100 900',
});

const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  variable: '--font-mono',
  weight: '100 900',
});

export const metadata: Metadata = {
  title: 'EasyMarket',
  description: 'Your one-stop shop for all academic needs',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          id="theme-script"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme') || 'dark';
                  document.documentElement.classList.add(theme);
                  document.documentElement.style.colorScheme = theme;
                } catch (e) {
                  document.documentElement.classList.add('dark');
                  document.documentElement.style.colorScheme = 'dark';
                }
              })();
            `,
          }}
        />
        <Script
          id="hydration-fix"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              // Comprehensive hydration fix for browser extensions
              (function() {
                // Suppress hydration warnings
                const originalConsoleError = console.error;
                console.error = function(...args) {
                  const message = args[0];
                  if (typeof message === 'string' &&
                      (message.includes('bis_skin_checked') ||
                       message.includes('bis_register') ||
                       message.includes('bis_use') ||
                       message.includes('data-bis-config') ||
                       message.includes('__processed_') ||
                       message.includes('chrome-extension://') ||
                       message.includes('hydration') ||
                       message.includes('server rendered HTML'))) {
                    return; // Suppress these specific warnings
                  }
                  originalConsoleError.apply(console, args);
                };

                // Clean up extension attributes on page load
                function cleanupExtensionAttributes() {
                  const extensionAttributes = [
                    'bis_skin_checked', 'bis_register', 'bis_use',
                    'data-bis-config', '__processed_'
                  ];

                  extensionAttributes.forEach(attr => {
                    const elements = document.querySelectorAll('[' + attr + ']');
                    elements.forEach(el => el.removeAttribute(attr));
                  });

                  // Remove extension scripts
                  const extensionScripts = document.querySelectorAll('script[src*="chrome-extension://"]');
                  extensionScripts.forEach(script => {
                    if (script.parentNode) {
                      script.parentNode.removeChild(script);
                    }
                  });
                }

                // Run cleanup after DOM is ready
                if (document.readyState === 'loading') {
                  document.addEventListener('DOMContentLoaded', cleanupExtensionAttributes);
                } else {
                  cleanupExtensionAttributes();
                }

                // Monitor for extension modifications
                const observer = new MutationObserver(function(mutations) {
                  mutations.forEach(function(mutation) {
                    if (mutation.type === 'attributes' || mutation.type === 'childList') {
                      cleanupExtensionAttributes();
                    }
                  });
                });

                // Start observing when DOM is ready
                if (document.body) {
                  observer.observe(document.body, {
                    attributes: true,
                    childList: true,
                    subtree: true,
                    attributeFilter: ['bis_skin_checked', 'bis_register', 'bis_use', 'data-bis-config']
                  });
                } else {
                  document.addEventListener('DOMContentLoaded', function() {
                    observer.observe(document.body, {
                      attributes: true,
                      childList: true,
                      subtree: true,
                      attributeFilter: ['bis_skin_checked', 'bis_register', 'bis_use', 'data-bis-config']
                    });
                  });
                }
              })();
            `,
          }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} ${bitter.variable}`} suppressHydrationWarning>
        <a 
          href="#main-content" 
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md"
        >
          Skip to main content
        </a>
        <ClientWrapper>{children}</ClientWrapper>
      </body>
    </html>
  );
}
