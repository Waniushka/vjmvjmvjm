/* E-mail d'une soumission du formulaire de contact : photo et dessin en pièces jointes.
   Netlify donne un lien par fichier ; on le télécharge ici. */
const FILES = { image: "Image", dessin: "Dessin" };

// Le type est lu dans les octets : le champ vient du public, son lien ou son en-tête ne prouvent rien.
function extension(bytes) {
  if (bytes.subarray(0, 4).toString("hex") === "89504e47") return "png";
  if (bytes.subarray(0, 3).toString("hex") === "ffd8ff") return "jpg";
  return null;
}

async function download(url, fetchFile) {
  if (!url.startsWith("https://")) return null;
  try {
    const response = await fetchFile(url, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) return null;
    const content = Buffer.from(await response.arrayBuffer());
    const ext = extension(content);
    return ext && { content, ext };
  } catch (error) {
    console.error("Fichier du formulaire illisible", error);
    return null;
  }
}

export async function contactMail(data, address, fetchFile = fetch) {
  const lines = [`Nom : ${data.nom}`, `Email : ${data.email}`, "", data.message];
  const attachments = [];
  await Promise.all(Object.entries(FILES).map(async ([field, label]) => {
    // La doc annonce une chaîne ; les anciennes soumissions donnent un objet { url }.
    const url = data[field]?.url ?? data[field];
    if (!url) return;
    const file = await download(String(url), fetchFile);
    if (file) attachments.push({ filename: `${field}.${file.ext}`, content: file.content });
    // Jamais de perte silencieuse : sans pièce jointe, le lien part dans le texte.
    else lines.push("", `${label} (non jointe, à ouvrir ici) : ${url}`);
  }));
  return {
    from: { name: "vjmvjmvjm.com", address },
    to: address,
    replyTo: { name: String(data.nom ?? ""), address: String(data.email ?? "") },
    subject: `Nouveau message de ${data.nom} depuis vjmvjmvjm.com`,
    text: lines.join("\n"),
    attachments,
  };
}
