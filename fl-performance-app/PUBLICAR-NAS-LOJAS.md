# FL Performance: publicar na Play Store e na App Store

O app abre o sistema que já está no ar. Mudou o sistema, o app muda junto, sem nova versão na loja.
Só é preciso reenviar quando mudar ícone, nome, permissões ou o endereço do sistema.

| | |
|---|---|
| ID do app (não muda depois do primeiro envio) | `br.com.ntech.flperformance` |
| Tela inicial | `/app` (sem login, o sistema leva para a entrada) |
| Endereço do sistema | variável `FL_APP_URL`, fora do código |

## 1. Antes de enviar

1. **Autorização do Fernando.** O app leva o nome e a marca dele. Peça o OK por escrito e combine em qual
   conta de loja ele será publicado. A Apple pode exigir que o app esteja na conta do dono da marca.
2. **Endereço do sistema.** Decidido: usar o endereço gratuito atual, sem domínio pago. Ele contém o IP do
   servidor e fica gravado no app. Se o IP mudar, o app para de abrir até sair uma versão nova nas lojas.
   No painel da Oracle, confira se o IP público é **reservado**, e não apague nem recrie a máquina.
3. **`integracao-site/nativo.js` no sistema.** Copie para `public/` do projeto `fl-performance` e carregue no
   layout principal (`<Script src="/nativo.js" strategy="beforeInteractive" />`). Sem ele, baixar PDF e
   compartilhar vídeo pode não funcionar dentro do app.
4. **Política de privacidade pública.** As duas lojas exigem o link. O sistema guarda dados de saúde (anamnese,
   avaliação, dor), que a LGPD trata como sensíveis.
5. **Exclusão de conta.** Se o aluno puder criar a conta sozinho, precisa haver exclusão dentro do app.
   Se só o treinador cadastra, explique isso na nota para a revisão e informe como pedir a exclusão.
6. **Conta de teste para a revisão**, com dados fictícios e senha própria. Não use a conta real do Fernando.
7. **Logo definitiva.** A de `assets/` é provisória. Troque os PNG mantendo os tamanhos e rode `npm run assets`.

## 2. Codemagic

1. Adicione este repositório no Codemagic.
2. Crie o grupo de variáveis `fl_performance` com `FL_APP_URL` = endereço atual do sistema, com `https://` e sem barra no final.
3. **Android:** em *Code signing identities → Android keystores*, gere ou envie uma chave com o nome de referência
   `fl_performance`. Guarde uma cópia do arquivo e das senhas.
4. **iOS:** o workflow usa a integração `MyK7 ASC`. Registre o ID `br.com.ntech.flperformance` na conta Apple,
   crie o app no App Store Connect e gere o perfil de distribuição para esse ID.
5. Rode `fl-android` e `fl-ios`. O primeiro entrega o `.aab`; o segundo envia ao App Store Connect.

## 3. Lojas

- **Play Store:** crie o app no Play Console e envie o `.aab` em *Teste interno*. Conta pessoal nova precisa de
  teste fechado com 12 pessoas por 14 dias antes da produção.
- **App Store:** preencha a ficha, escolha o build e envie para revisão.
- **Risco na Apple:** a regra 4.2 recusa app que parece só um site. Ajuda mostrar na nota de revisão o que é de
  uso diário (treino do dia com timer, check-in, evolução). Notificações nativas reforçariam bastante; ainda
  não estão no app.
- **Pagamentos:** o app não deve vender conteúdo digital por fora da loja. Aula e acompanhamento presencial podem
  ser cobrados por fora.

## 4. Textos da ficha (rascunho)

**Nome:** FL Performance

**Subtítulo (Apple, até 30):** Treino e evolução do atleta

**Descrição curta (Google, até 80):** Seu treino do dia, check-in e evolução com o treinador Fernando Leite.

**Descrição:**

> O FL Performance é o app dos alunos e atletas do treinador Fernando Leite.
>
> • Treino do dia com séries, carga e timer de descanso
> • Check-in diário de prontidão
> • Evolução nas avaliações e nos testes físicos
> • Recordes pessoais e conquistas
>
> O acesso é para alunos cadastrados pelo treinador.
>
> O app apoia o treinamento e não substitui avaliação médica.

**Categoria:** Saúde e fitness

**Dados a declarar (confira com o que o sistema guarda hoje):** nome, e-mail, telefone, dados de saúde e
condicionamento físico, fotos e vídeos. Vinculados à pessoa, usados para o funcionamento do app.

**Capturas:** tire do sistema com a conta de teste, nunca com dados de alunos reais.

## 5. Gerar no PC (Android)

```powershell
$env:FL_APP_URL = "https://endereco-do-sistema"
npm ci
npm run sync -- android
cd android; .\gradlew.bat bundleRelease
```

Antes, copie `android/keystore.properties.example` para `keystore.properties` e preencha.
A cada envio, aumente a versão: `$env:FL_VERSION_CODE = "2"`.
