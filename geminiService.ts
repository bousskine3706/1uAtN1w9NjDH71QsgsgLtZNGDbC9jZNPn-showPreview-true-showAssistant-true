
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeBookImage = async (base64Image: string) => {
  const model = "gemini-3-flash-preview";
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image.split(',')[1] || base64Image,
          },
        },
        {
          text: "استخرج بيانات الكتاب من هذه الصورة (الغلاف أو صفحة العنوان). يرجى تقديم النتائج باللغة العربية ككائن JSON يحتوي على الحقول التالية: title, subtitle, author, publisher, yearOfPublication, edition, pageCount, category, summary, keywords (array), isbn, legalDeposit. إذا لم تكن متأكدًا من حقل ما، اتركه فارغًا.",
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          author: { type: Type.STRING },
          publisher: { type: Type.STRING },
          yearOfPublication: { type: Type.NUMBER },
          edition: { type: Type.STRING },
          pageCount: { type: Type.NUMBER },
          category: { type: Type.STRING },
          summary: { type: Type.STRING },
          keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          isbn: { type: Type.STRING },
          legalDeposit: { type: Type.STRING },
        },
      },
    },
  });

  return JSON.parse(response.text);
};

export const suggestEnrichment = async (title: string, author: string) => {
  const model = "gemini-3-flash-preview";
  const response = await ai.models.generateContent({
    model,
    contents: `اقترح تصنيفاً وملخصاً وكلمات مفتاحية لكتاب بعنوان "${title}" للمؤلف "${author}". أجب بصيغة JSON فقط.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          summary: { type: Type.STRING },
          keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      },
    },
  });
  return JSON.parse(response.text);
};

export const validateAndFetchByISBN = async (isbn: string) => {
  const model = "gemini-3-flash-preview";
  const response = await ai.models.generateContent({
    model,
    contents: `تحقق من صحة رقم ISBN التالي: "${isbn}". إذا كان صحيحاً، قم بجلب بيانات الكتاب (العنوان، المؤلف، الناشر، سنة النشر). أجب بصيغة JSON توضح إذا كان صالحاً أم لا مع البيانات.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isValid: { type: Type.BOOLEAN },
          reason: { type: Type.STRING, description: "سبب عدم الصحة إن وجد" },
          bookData: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              author: { type: Type.STRING },
              publisher: { type: Type.STRING },
              yearOfPublication: { type: Type.NUMBER }
            }
          }
        },
        required: ["isValid"]
      },
    },
  });
  return JSON.parse(response.text);
};
