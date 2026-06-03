# 🎨 Embeds Modernos - Guia de Uso

Seu bot foi atualizado para usar **Discord.js EmbedBuilder V2**, o padrão moderno recomendado.

## ✨ Principais Mudanças

### Antes (Antigo)
```typescript
import { createEmbed } from "@magicyan/discord";

const embed = createEmbed({
    color: settings.colors.success,
    description: "Olá!",
    thumbnail: user.displayAvatarURL(),
});
```

### Depois (Moderno)
```typescript
import { EmbedBuilder } from "discord.js";

const embed = new EmbedBuilder()
    .setColor(settings.colors.success)
    .setDescription("Olá!")
    .setThumbnail(user.displayAvatarURL());
```

## 🚀 Exemplos de Uso

### Embed Simples
```typescript
const embed = new EmbedBuilder()
    .setColor("#3b82f6")
    .setTitle("Título do Embed")
    .setDescription("Descrição aqui");
```

### Embed com Autor
```typescript
const embed = new EmbedBuilder()
    .setColor(settings.colors.primary)
    .setAuthor({
        name: "Nome do Autor",
        iconURL: user.displayAvatarURL()
    })
    .setDescription("Conteúdo");
```

### Embed com Campos
```typescript
const embed = new EmbedBuilder()
    .setColor(settings.colors.success)
    .setTitle("Informações")
    .addFields(
        { name: "Campo 1", value: "Valor 1", inline: true },
        { name: "Campo 2", value: "Valor 2", inline: true },
        { name: "Campo 3", value: "Valor 3", inline: false }
    );
```

### Embed com Footer e Timestamp
```typescript
const embed = new EmbedBuilder()
    .setColor(settings.colors.warning)
    .setDescription("Embed com rodapé")
    .setFooter({
        text: "Rodapé do embed",
        iconURL: client.user.displayAvatarURL()
    })
    .setTimestamp();
```

### Embed com Imagem
```typescript
const embed = new EmbedBuilder()
    .setColor(settings.colors.primary)
    .setImage("https://exemplo.com/imagem.png")
    .setThumbnail(user.displayAvatarURL());
```

## 🎯 Usando o Sistema `res`

O sistema `res` foi modernizado para usar `EmbedBuilder`:

```typescript
import { res } from "functions/utils/embeds.js";

// Método simples com descrição
await interaction.reply(res.success("Operação realizada com sucesso!"));
await interaction.reply(res.danger("Erro ao processar requisição"));
await interaction.reply(res.warning("Atenção: operação em andamento"));

// Com opções adicionais
await interaction.reply(res.primary("Olá!", {
    title: "Saudação",
    author: { name: "Bot" },
    ephemeral: false
}));

// Com campos adicionais
await interaction.reply(res.success("Usuário adicionado!", {
    fields: [
        { name: "ID", value: "12345", inline: true },
        { name: "Nome", value: "João", inline: true }
    ]
}));
```

## 📋 Cores Disponíveis

```typescript
settings.colors = {
    // Cores Padrão
    default: "#2B2D31",
    primary: "#3b82f6",
    secondary: "#4f545c",
    success: "#22c55e",
    danger: "#ED4245",
    warning: "#fbbd23",

    // Cores Discord
    azoxo: "#5865F2",
    green: "#57F287",
    yellow: "#FEE75C",
    fuchsia: "#EB459E",
    magic: "#c026d3",

    // Cores Especiais
    developer: "#3e70dd",
    balance: "#45ddc0",
    brilliance: "#f07d5f",
    nitro: "#ff6bfa",
    bravery: "#9c84ef"
}
```

## 🔧 Métodos do EmbedBuilder

```typescript
const embed = new EmbedBuilder();

// Essenciais
.setColor(color)           // Cor do embed
.setDescription(text)      // Descrição
.setTitle(text)            // Título

// Imagens
.setImage(url)             // Imagem grande
.setThumbnail(url)         // Imagem pequena

// Autor e Footer
.setAuthor(options)        // Autor
.setFooter(options)        // Rodapé

// Conteúdo
.addFields(fields)         // Adicionar campos
.addField(name, value)     // Adicionar campo único

// Data/Hora
.setTimestamp(date)        // Data/hora (ou agora)

// URL
.setURL(url)               // Link do embed

// Misc
.setThumbnail(url)         // Thumbnail
.toJSON()                  // Converter para JSON
```

## ✅ Checklist de Atualização

- [x] Arquivo `embeds.ts` - Modernizado com EmbedBuilder
- [x] `settings/error.ts` - Usando EmbedBuilder
- [x] `commands/private/profile.ts` - Modernizado
- [x] `menus/auth/panel.ts` - Modernizado
- [x] `menus/users/connections.ts` - Modernizado
- [x] `menus/manage/members/move.ts` - Modernizado

## 🎓 Documentação Oficial

- [Discord.js EmbedBuilder Docs](https://discord.js.org/#/docs/discord.js/main/class/EmbedBuilder)
- [Discord API - Embeds](https://discord.com/developers/docs/resources/channel#embed-object)

---

**Nota:** Todos os embeds do seu bot agora usam o padrão moderno do Discord.js V14!
