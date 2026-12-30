# CRM Estética NTECH

CRM para clínicas de estética com a identidade NTECH. É uma página única (`crm-estetica/index.html`), sem build e sem dependências.

## O que faz

- **Hoje**: leads em aberto, agenda dos próximos 7 dias, valor em negociação e fechado no mês; listas de horários para confirmar, retornos de manutenção vencendo, leads novos e aniversariantes.
- **Funil**: Novo lead → Em conversa → Avaliação agendada → Procedimento feito → Em manutenção → Perdido. Arraste os cartões entre as etapas.
- **Clientes**: busca, filtros e ficha completa (WhatsApp, procedimento, origem, valor, data marcada, último procedimento, aniversário, observações).
- **Retornos automáticos** pelo intervalo de cada procedimento (toxina a cada 4 meses, preenchimento a cada 10, limpeza de pele a cada 30 dias…).
- **WhatsApp**: cada cliente tem um botão que abre a conversa com a mensagem pronta (6 modelos editáveis com `{nome}`, `{procedimento}`, `{data}`, `{clinica}`), e a aba WhatsApp gera o link da clínica para a bio do Instagram.

## Onde ficam os dados

Neste site, os dados ficam salvos **no navegador de quem usa** (localStorage). Cada computador ou celular tem a sua cópia. Use **WhatsApp → Backup dos dados** para baixar um arquivo `.json` toda semana e para levar os dados para outro aparelho. Limpar os dados do navegador apaga os clientes.

## Publicar no Render

O arquivo `render.yaml` cria um site estático gratuito chamado `crm-estetica-ntech`.

1. Abra https://render.com/deploy?repo=https://github.com/picancoyuri-web/convite-luise
2. Entre na sua conta do Render e confirme em **Deploy Blueprint**.
3. O endereço fica em `https://crm-estetica-ntech.onrender.com` (ou com um sufixo, se o nome já estiver em uso). A cada push na branch, o Render publica de novo.

Para testar localmente, basta abrir `crm-estetica/index.html` no navegador.

---

# App FL Performance

A pasta `fl-performance-app/` é o app Android e iOS do sistema FL Performance. O passo a passo das lojas está em [`fl-performance-app/PUBLICAR-NAS-LOJAS.md`](fl-performance-app/PUBLICAR-NAS-LOJAS.md).
