export interface Topic {
  id: number;
  name: string;
}

export interface FormRequest {
  email: string;
  phone: string;
  topicId: number;
  message: string;
  captchaToken: string;
}

export interface FormResponse {
  success: boolean;
  messageId: number;
  contact: {
    email: string;
    phone: string;
  };
  topic: string;
  message: string;
  createdAt: string;
}