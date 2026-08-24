export interface FAQEntry {
  id: number;
  category: string;
  question: string;
  answer: string;
  keywords: string[];
}

export const FAQ_DATA: FAQEntry[] = [
  {
    id: 1,
    category: "Billing",
    question: "How do I get a refund?",
    answer: "We offer full refunds within 30 days of purchase. Contact support@company.com with your order number and we'll process it within 2-3 business days. Refunds are issued to the original payment method.",
    keywords: ["refund", "money back", "return", "charge", "payment"],
  },
  {
    id: 2,
    category: "Billing",
    question: "What payment methods do you accept?",
    answer: "We accept Visa, Mastercard, American Express, and PayPal. Enterprise customers can also pay via invoice with NET-30 terms. All payments are processed securely through Stripe.",
    keywords: ["payment", "credit card", "paypal", "invoice", "billing"],
  },
  {
    id: 3,
    category: "Account",
    question: "How do I reset my password?",
    answer: "Go to the login page and click 'Forgot Password'. Enter your email and you'll receive a reset link within 2 minutes. The link expires after 24 hours. If you don't see the email, check your spam folder.",
    keywords: ["password", "reset", "login", "forgot", "account", "access"],
  },
  {
    id: 4,
    category: "Account",
    question: "How do I delete my account?",
    answer: "Go to Settings > Account > Delete Account. This action is permanent and cannot be undone. All your data will be removed within 30 days. Active subscriptions will be cancelled and refunded pro-rata.",
    keywords: ["delete", "account", "remove", "close", "cancel"],
  },
  {
    id: 5,
    category: "Technical",
    question: "The app is loading slowly or crashing.",
    answer: "Try these steps: 1) Clear your browser cache and cookies. 2) Disable browser extensions. 3) Try incognito/private mode. 4) Check our status page at status.company.com for outages. If the issue persists, submit a ticket with your browser version and OS.",
    keywords: ["slow", "crash", "loading", "bug", "error", "broken", "freeze"],
  },
  {
    id: 6,
    category: "Technical",
    question: "How do I integrate the API?",
    answer: "Our REST API documentation is at docs.company.com/api. You'll need an API key from Settings > API Keys. Rate limits are 1000 requests/minute on the free plan and 10,000/minute on Pro. All endpoints use Bearer token authentication.",
    keywords: ["api", "integration", "developer", "endpoint", "key", "rest"],
  },
  {
    id: 7,
    category: "Shipping",
    question: "How long does shipping take?",
    answer: "Standard shipping: 5-7 business days. Express shipping: 2-3 business days. Overnight: 1 business day. International shipping: 7-14 business days depending on customs. Tracking numbers are emailed within 24 hours of dispatch.",
    keywords: ["shipping", "delivery", "tracking", "package", "arrival", "time"],
  },
  {
    id: 8,
    category: "Shipping",
    question: "My order arrived damaged. What do I do?",
    answer: "We're sorry about that! Take photos of the damage and email them to support@company.com with your order number. We'll ship a replacement within 24 hours — no need to return the damaged item. You'll receive a prepaid return label if we need it back.",
    keywords: ["damaged", "broken", "defective", "wrong", "missing", "order"],
  },
  {
    id: 9,
    category: "Subscription",
    question: "How do I upgrade my plan?",
    answer: "Go to Settings > Billing > Change Plan. Upgrades take effect immediately and you'll be charged a prorated amount for the remainder of your billing cycle. New features unlock instantly after upgrade.",
    keywords: ["upgrade", "plan", "subscription", "pricing", "pro", "tier"],
  },
  {
    id: 10,
    category: "Subscription",
    question: "Can I pause my subscription?",
    answer: "Yes! Go to Settings > Billing > Pause Subscription. You can pause for 1, 2, or 3 months. Your data is preserved during the pause. Billing resumes automatically after the pause period ends. You can also resume early at any time.",
    keywords: ["pause", "freeze", "suspend", "subscription", "stop", "hold"],
  },
];

/**
 * Simple keyword-matching function to find relevant FAQ entries
 * for a given customer question. Returns top 3 matches.
 */
export function findRelevantFAQs(customerQuestion: string): FAQEntry[] {
  const lower = customerQuestion.toLowerCase();
  const words = lower.split(/\s+/).filter((w) => w.length > 2);

  const scored = FAQ_DATA.map((entry) => {
    let score = 0;
    for (const word of words) {
      for (const kw of entry.keywords) {
        if (kw.includes(word) || word.includes(kw)) {
          score += 2;
        }
      }
      if (lower.includes(entry.question.toLowerCase())) {
        score += 5;
      }
    }
    return { entry, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((s) => s.entry);
}
