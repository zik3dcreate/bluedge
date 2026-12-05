/** Shared form status copy (success/error banners, security check). */
export const formStatusCopy = {
  errors: {
    validation: "Please fix the highlighted fields and send again.",
    captcha: "The security check didn't complete. Please send again.",
    captchaUnavailable:
      "This form can't be sent right now because its security check isn't available. Please use the phone, email or WhatsApp details on this page instead.",
    captchaPending: "The security check is still loading. Please wait a moment and send again.",
    rate_limited:
      "You've sent several forms in a short time. Please wait 10 minutes and try again, or call or WhatsApp us.",
    email:
      "We saved your address but couldn't send the confirmation email. Please try again later, or contact us.",
    upload: "We couldn't upload your CV. Please try again in a moment.",
    server:
      "Something went wrong on our side and nothing was sent. Please try again in a moment, or call or WhatsApp us.",
    network: "We couldn't reach the server. Check your connection and send again.",
  },
  /** Error banner heading (the details follow). */
  errorTitle: "Not sent",
  captchaLabel: "Security check",
  /** Label of the hidden honeypot field (people never see it). */
  honeypotLabel: "Leave this field empty",
  sendAnother: "Send another message",
};

export type FormStatusCode = keyof typeof formStatusCopy.errors;
