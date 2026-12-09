export interface ContactMessage {
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
  platformId: string;
}

export interface ContactSubmissionDependencies {
  persist: (message: ContactMessage) => Promise<void>;
  notify?: (message: ContactMessage) => Promise<boolean>;
}

export async function submitContactMessage(
  message: ContactMessage,
  dependencies: ContactSubmissionDependencies,
): Promise<{ emailSent: boolean }> {
  await dependencies.persist(message);
  if (!dependencies.notify) return { emailSent: false };

  try {
    return { emailSent: await dependencies.notify(message) };
  } catch {
    return { emailSent: false };
  }
}
