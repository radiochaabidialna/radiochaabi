import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

export const importSql = action({
  args: {
    tableName: v.string(),
    sqlContent: v.string(),
  },
  handler: async (ctx, args) => {
    // Better SQL parsing: Find all VALUES blocks
    // This regex looks for VALUES followed by one or more rows (parenthesized blocks)
    // It's still a bit simplified but much more robust than the previous index-based approach.
    
    const rows: string[][] = [];
    
    // We split the SQL into statements if there are multiple INSERT INTOs
    const statements = args.sqlContent.split(/INSERT INTO/i);
    
    for (const stmt of statements) {
      if (!stmt.trim()) continue;
      
      const valuesMatch = stmt.match(/VALUES\s*(.*)/is);
      if (!valuesMatch) continue;
      
      const dataPart = valuesMatch[1].trim();
      // Extract all ( ... ) blocks
      const extractedRows = parseSqlValues(dataPart);
      for (const row of extractedRows) {
        rows.push(parseSqlRow(row));
      }
    }

    if (rows.length === 0) return { success: false, message: "Aucune donnée détectée. Vérifiez que votre SQL contient bien des blocs 'INSERT INTO ... VALUES (...)'." };

    let count = 0;
    const batchSize = 10; // Smaller batch for stability
    
    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      
      await Promise.all(batch.map(async (fields) => {
        try {
          switch (args.tableName) {
            case "categories":
              await ctx.runMutation(api.radio.insertCategorie, { mysql_id: pInt(fields[0]), nom: clean(fields[1]) });
              break;
            case "artistes":
              await ctx.runMutation(api.radio.insertArtiste, {
                mysql_id: pInt(fields[0]), nom: clean(fields[1]), bio: clean(fields[2]),
                user_id: pInt(fields[3]), image: clean(fields[4]), categorie_id: pInt(fields[5]),
                views: pInt(fields[6]), likes: pInt(fields[7]), created_at: clean(fields[8])
              });
              break;
            case "chansons":
              await ctx.runMutation(api.radio.insertChanson, {
                mysql_id: pInt(fields[0]), titre: clean(fields[1]), user_id: pInt(fields[2]),
                artiste_mysql_id: pInt(fields[3]), image: clean(fields[4]), audio: clean(fields[5]),
                categorie_id: pInt(fields[6]), views: pInt(fields[7]), likes: pInt(fields[8]),
                created_at: clean(fields[9])
              });
              break;
            case "emissions":
              await ctx.runMutation(api.radio.insertEmission, {
                mysql_id: pInt(fields[0]), numero_emission: pInt(fields[1]), titre: clean(fields[2]),
                description: clean(fields[3]), image: clean(fields[4]), audio: clean(fields[5]),
                categorie_id: pInt(fields[6]), animateur_id: pInt(fields[7]),
                views: pInt(fields[8]), likes: pInt(fields[9]), date_emission: clean(fields[10]),
                date_creation: clean(fields[11]), date_modification: clean(fields[12])
              });
              break;
            case "interviews":
              await ctx.runMutation(api.radio.insertInterview, {
                mysql_id: pInt(fields[0]), artiste_nom: clean(fields[1]), user_id: pInt(fields[2]),
                artiste_mysql_id: pInt(fields[3]), image: clean(fields[4]), audio: clean(fields[5]),
                categorie_id: pInt(fields[6]), views: pInt(fields[7]), likes: pInt(fields[8]),
                date_interview: clean(fields[9])
              });
              break;
            case "dedicaces":
              await ctx.runMutation(api.radio.insertDedicace, {
                mysql_id: pInt(fields[0]), nom: clean(fields[1]), pour: clean(fields[2]),
                description: clean(fields[3]), likes: pInt(fields[4]), created_at: clean(fields[5])
              });
              break;
            case "bouqalla":
              await ctx.runMutation(api.radio.insertBouqalla, {
                mysql_id: pInt(fields[0]), num: pInt(fields[1]),
                arabe: clean(fields[2]), phonetic: clean(fields[3]), francais: clean(fields[4])
              });
              break;
            case "emission_invites":
              await ctx.runMutation(api.radio.insertEmissionInvite, {
                mysql_id: pInt(fields[0]), emission_id: pInt(fields[1]), 
                artiste_id: fields[2] === "NULL" ? 0 : pInt(fields[2]),
                invite_externe_nom: clean(fields[3]), invite_externe_type: clean(fields[4]),
                invite_externe_image: clean(fields[5]), invite_externe_bio: clean(fields[6]),
                ordre: pInt(fields[7]), created_at: clean(fields[8])
              });
              break;
            case "emission_comments":
              await ctx.runMutation(api.radio.insertEmissionComment, {
                mysql_id: pInt(fields[0]), emission_id: pInt(fields[1]),
                nom: clean(fields[2]), email: clean(fields[3]),
                message: clean(fields[4]), created_at: clean(fields[5])
              });
              break;
            case "emission_ratings":
              await ctx.runMutation(api.radio.insertEmissionRating, {
                mysql_id: pInt(fields[0]), emission_id: pInt(fields[1]),
                rating: pInt(fields[2]), user_ip: clean(fields[3]),
                created_at: clean(fields[4])
              });
              break;
            case "commentaires":
              await ctx.runMutation(api.radio.insertCommentaire, {
                mysql_id: pInt(fields[0]), nom: clean(fields[1]), email: clean(fields[2]),
                message: clean(fields[3]), rating: pInt(fields[4]), created_at: clean(fields[5])
              });
              break;
            case "contacts":
              await ctx.runMutation(api.radio.insertContact, {
                mysql_id: pInt(fields[0]), nom: clean(fields[1]), email: clean(fields[2]),
                phone: clean(fields[3]), message: clean(fields[4]), sujet: clean(fields[5]),
                created_at: clean(fields[6])
              });
              break;
            case "users":
              await ctx.runMutation(api.radio.insertUser, {
                mysql_id: pInt(fields[0]), nom: clean(fields[1]), email: clean(fields[2]),
                password: clean(fields[3]), image: clean(fields[4]), role: clean(fields[5]),
                created_at: clean(fields[6])
              });
              break;
            case "emission_views":
              await ctx.runMutation(api.radio.insertEmissionView, {
                emission_id: pInt(fields[1]), user_ip: clean(fields[2]),
                created_at: fields[3] ? new Date(clean(fields[3])).getTime() || Date.now() : Date.now()
              });
              break;
            case "emission_likes":
              await ctx.runMutation(api.radio.insertEmissionLike, {
                emission_id: pInt(fields[1]), user_ip: clean(fields[2]),
                created_at: fields[3] ? new Date(clean(fields[3])).getTime() || Date.now() : Date.now()
              });
              break;
          }
          count++;
        } catch (e) { 
          console.error(`Erreur d'importation sur ${args.tableName}:`, e); 
        }
      }));
    }
    
    return { success: true, count, message: `${count} lignes importées dans ${args.tableName}.` };
  }
});

function pInt(val: string | undefined): number {
  if (!val || val.toUpperCase() === "NULL") return 0;
  // Remove possible quotes around numbers
  const cleanVal = val.trim().replace(/^['"]|['"]$/g, "");
  const n = parseInt(cleanVal);
  return isNaN(n) ? 0 : n;
}

function parseSqlValues(data: string): string[] {
  const rows: string[] = [];
  let current = "";
  let inString = false;
  let quoteChar = "";
  let parenLevel = 0;

  for (let i = 0; i < data.length; i++) {
    const char = data[i];
    if (inString) {
      if (char === quoteChar && data[i-1] !== "\\") inString = false;
      current += char;
    } else {
      if (char === "'" || char === '"') { 
        inString = true; 
        quoteChar = char; 
        current += char;
      } else if (char === "(") {
        if (parenLevel === 0) current = ""; // Reset current at start of new block
        parenLevel++;
        if (parenLevel > 1) current += char;
      } else if (char === ")") {
        parenLevel--;
        if (parenLevel === 0) {
          rows.push(current.trim());
          current = "";
        } else {
          current += char;
        }
      } else if (parenLevel > 0) {
        current += char;
      }
      // If we see a semicolon outside parens, we might have reached end of statement
      if (char === ";" && parenLevel === 0) break;
    }
  }
  return rows;
}

function parseSqlRow(row: string): string[] {
  const result: string[] = [];
  let current = "";
  let inString = false;
  let quoteChar = "";
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (inString) {
      if (char === quoteChar && row[i-1] !== "\\") inString = false;
      current += char;
    } else {
      if (char === "'" || char === '"') { 
        inString = true; 
        quoteChar = char; 
        current += char;
      } else if (char === ",") {
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
  }
  result.push(current.trim());
  return result;
}

function clean(val: string | undefined): string {
  if (!val || val.toUpperCase() === "NULL") return "";
  let s = val.trim();
  // Remove surrounding quotes
  if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
    s = s.slice(1, -1);
  }
  // Unescape
  return s.replace(/\\'/g, "'")
          .replace(/\\"/g, '"')
          .replace(/\\n/g, "\n")
          .replace(/\\r/g, "\r")
          .replace(/\\t/g, "\t")
          .replace(/''/g, "'")
          .replace(/""/g, '"');
}
