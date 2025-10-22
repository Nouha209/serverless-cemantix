function handlePreFlightRequest(): Response {
  return new Response("Preflight OK!", {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type",
    },
  });
}

async function handler(_req: Request): Promise<Response> {
  // ✅ 1️⃣ IMPORTANT : il faut retourner la réponse ici
  if (_req.method === "OPTIONS") {
    return handlePreFlightRequest();
  }

  const headers = new Headers();
  headers.append("Content-Type", "application/json");

  // ✅ 2️⃣ Récupération du mot envoyé depuis ton front
  const url = new URL(_req.url);
  const word = url.searchParams.get("word");

  // ✅ 3️⃣ Vérification de la valeur reçue
  if (!word) {
    return new Response(JSON.stringify({ error: "Missing 'word' parameter" }), {
      status: 400,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }

  // ✅ 4️⃣ Construction du corps de la requête vers l’API Word2Vec
  const similarityRequestBody = JSON.stringify({
    word1: word,         // <--- ton mot saisi par l’utilisateur
    word2: "supelec",    // <--- mot cible que tu compares
  });

  const requestOptions = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: similarityRequestBody,
  };

  try {
    // ✅ 5️⃣ Envoi vers l’API externe
    const response = await fetch("https://word2vec.nicolasfley.fr/similarity", requestOptions);

    if (!response.ok) {
      console.error(`Error: ${response.statusText}`);
      return new Response(JSON.stringify({ error: response.statusText }), {
        status: response.status,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    // ✅ 6️⃣ Récupération du JSON
    const result = await response.json();

    // ✅ 7️⃣ Log côté serveur (visible dans la console Deno)
    console.log("Similarity result:", result);

    // ✅ 8️⃣ Retour au front (Angular)
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "content-type",
      },
    });

  } catch (error) {
    console.error("Fetch error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }
}

Deno.serve(handler);
