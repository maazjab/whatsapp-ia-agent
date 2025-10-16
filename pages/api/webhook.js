import axios from "axios";

export default async function handler(req, res) {
  // Vérification du webhook Meta
  if (req.method === "GET") {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (
      mode &&
      token &&
      mode === "subscribe" &&
      token === process.env.VERIFY_TOKEN
    ) {
      return res.status(200).send(challenge);
    } else {
      return res.sendStatus(403);
    }
  }

  // Réception d'un message
  if (req.method === "POST") {
    try {
      const entry = req.body.entry?.[0];
      const changes = entry?.changes?.[0];
      const message = changes?.value?.messages?.[0];

      if (message && message.text) {
        const from = message.from; // numéro WhatsApp
        const text = message.text.body;

        // Appel à l’IA interne
        const aiResponse = await axios.post(
          `${process.env.NEXT_PUBLIC_BASE_URL}/api/ai/reply`,
          {
            message: text,
            sender: from,
          }
        );

        console.log("Message reçu:", message.text.body);
        console.log("Expéditeur:", message.from);

        // Envoi de la réponse à l’utilisateur WhatsApp
        await axios.post(
          `https://graph.facebook.com/v17.0/${process.env.PHONE_NUMBER_ID}/messages`,
          {
            messaging_product: "whatsapp",
            to: from,
            text: { body: aiResponse.data.reply },
          },
          { headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` } }
        );
      }
      return res.sendStatus(200);
    } catch (e) {
      console.error("Erreur webhook:", e.message);
      return res.sendStatus(500);
    }
  }

  return res.sendStatus(405);
}
