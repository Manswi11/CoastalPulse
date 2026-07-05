import client from './client'

export async function translateText({ text, targetLang, sourceLang }) {
  const { data } = await client.post('/translate', { text, targetLang, sourceLang })
  return data
}
