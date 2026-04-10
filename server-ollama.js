console.log("--- MEDICAL CHATBOT WITH OLLAMA (GRATUIT & ILLIMITÉ) ---");
const express = require('express');
const axios = require('axios');
require('dotenv').config();
const cors = require('cors');

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(cors());

// ===== Traitement du texte avec OLLAMA (gratuit, illimité) =====
app.post('/api/process-text', async (req, res) => {
  console.log('📥 POST /api/process-text reçu (Ollama)');
  try {
    const { userMessage } = req.body;
    
    if (!userMessage) {
      return res.status(400).json({ error: 'Aucun message reçu' });
    }

    console.log('📝 Message utilisateur:', userMessage);

    const systemPrompt = `Tu es un assistant médical en francais.
Réponds entre 1 et 3 phrases maximum.
Vas droit au but. Donne un conseil simple ou pose une question courte.
Si nécessaire, dis "استشير طبيب" (consulte un médecin).
Toujours en français, bienveillant mais bref 

Patient: ${userMessage}

Assistant médical (réponds en français):`;

    console.log('🤖 Envoi à Ollama...');

    const response = await axios.post('http://localhost:11434/api/generate', {
      model: 'llama3.2',
      prompt: systemPrompt,
      stream: false,
      options: {
        temperature: 0.7,
        top_p: 0.9,
        max_tokens: 500
      }
    });

    let assistantResponse = response.data.response;
    assistantResponse = assistantResponse.replace(/Assistant médical[^:]*:\s*/g, '');
    assistantResponse = assistantResponse.trim();
    
    console.log('💬 Réponse assistant:', assistantResponse);
    res.json({ response: assistantResponse });
  } catch (error) {
    console.error('❌ Erreur Ollama:', error.message);
    res.status(500).json({ error: 'Erreur lors de la génération Ollama', details: error.message });
  }
});

// ===== Health check =====
app.get('/api/health', (req, res) => {
  res.json({ 
    status: '✅ Serveur fonctionne avec Ollama!', 
    port: PORT,
    mode: 'Ollama (gratuit, illimité)'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Serveur lancé sur http://localhost:${PORT}`);
  console.log(`🤖 Mode: Ollama (gratuit, illimité)`);
  console.log(`📋 API disponibles :`);
  console.log(`   - POST http://localhost:${PORT}/api/process-text`);
  console.log(`   - GET  http://localhost:${PORT}/api/health`);
  console.log(`\n💡 Vérifiez que Ollama tourne sur http://localhost:11434\n`);
});
