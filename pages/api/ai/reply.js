import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export default async function handler(req, res) {
  try {
    const { message } = req.body;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Tu es un agent WhatsApp serviable et professionnel.",
        },
        { role: "user", content: message },
      ],
    });

    const reply = completion.choices[0].message.content;

    console.log("Réponse IA:", aiResponse.data.reply);

    return res.status(200).json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({ reply: "Désolé, une erreur est survenue 😔" });
  }
}
