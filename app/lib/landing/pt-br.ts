import type { LandingCopy } from './types'

/**
 * Brazilian Portuguese. Feature and Journey names match the app's own pt-BR
 * text (limba_mobile src/i18n/locales/pt-BR); keep them in step.
 */
export const ptBr: LandingCopy = {
  lang: 'pt-BR',
  homeHref: '/pt-br',
  homeLabel: 'Página inicial do Limba',
  navLabel: 'Navegação principal',
  store: {
    appStoreHref: 'https://apps.apple.com/br/app/id6756675956',
    playStoreHref:
      'https://play.google.com/store/apps/details?id=com.trillLabs.limba&hl=pt_BR',
    appStoreLabel: 'Baixar o Limba na App Store',
    playStoreLabel: 'Baixar o Limba no Google Play',
    appStoreBadge: {
      src: '/images/pt-br/app-store-badge.svg',
      alt: 'Baixar na App Store',
      width: 120,
      height: 40,
    },
    playStoreBadge: {
      src: '/images/pt-br/google-play-badge.png',
      alt: 'Disponível no Google Play',
      width: 646,
      height: 192,
    },
  },
  hero: {
    badge: 'Por especialistas de Stanford e do Imperial',
    headline: 'Sinta-se melhor em',
    highlightedText: 'menos de 5 minutos',
    headlineContinued: 'por dia',
    description:
      'O Limba entende onde seu corpo incomoda e monta rotinas curtas e personalizadas, além de Jornadas guiadas que cabem no seu dia de trabalho.',
    phones: [
      {
        src: '/images/pt-br/stretch-player.png',
        alt: 'Tela de alongamento do Limba com a Postura da Criança e o cronômetro',
        showLabel: 'Mostrar a tela de alongamento',
      },
      {
        src: '/images/pt-br/ask-limba.png',
        alt: 'Conversa no Pergunte ao Limba sobre nuca e ombros tensos',
        showLabel: 'Mostrar o Pergunte ao Limba',
      },
      {
        src: '/images/pt-br/home.png',
        alt: 'Tela inicial do Limba com a Jornada Joelhos de Aço e a rotina de hoje',
        showLabel: 'Mostrar a tela inicial',
      },
    ],
    phonesLabel: 'Telas do app Limba',
    pauseLabel: 'Pausar a troca de telas',
    playLabel: 'Retomar a troca de telas',
  },
  valueProp: {
    title: 'Bem-estar que cabe na sua vida',
    description:
      'Para quem precisa se sentir melhor, não de mais um compromisso na agenda.',
    features: [
      {
        id: 'personalised',
        icon: 'sparkle',
        title: 'Feito para você',
        description:
          'Conte onde incomoda. Ombros tensos de tanto digitar, lombar travada de ficar sentado: o Limba entende o que você sente e monta rotinas para essas áreas.',
      },
      {
        id: 'journeys',
        icon: 'journeys',
        title: 'Jornadas',
        description:
          'Quando um incômodo não vai embora, escolha uma Jornada para joelhos, costas ou quadril, ou crie a sua. Uma rotina curta por dia e um selo esperando no final.',
      },
      {
        id: 'ask-limba',
        icon: 'chat',
        title: 'Pergunte ao Limba',
        description:
          'Diga como você está se sentindo, do seu jeito, e receba na hora uma rotina focada no que você precisa. Sem adivinhação, com orientação passo a passo.',
      },
      {
        id: 'quick',
        icon: 'clock',
        title: 'Menos de 5 minutos',
        description:
          'Sem academia e sem equipamento. São movimentos curtos e eficazes, que cabem no seu dia e melhoram sua mobilidade com o tempo.',
      },
      {
        id: 'progress',
        icon: 'trophy',
        title: 'Um hábito que pega',
        description:
          'Mobilidade de verdade vem com constância, e o Limba valoriza isso. Conquiste marcos e veja o gato Limba evoluir com você, sem que vire obrigação.',
      },
    ],
  },
  howItWorks: {
    eyebrow: 'Como funciona',
    title: 'Por dentro do app: seu caminho para se sentir melhor',
    description:
      'O Limba foi feito para gente de verdade, com o corpo travado e a agenda cheia. Veja como ajudamos você a criar um hábito de movimento que dura.',
    features: [
      {
        id: 'profile',
        title: 'Seu perfil de bem-estar',
        paragraphs: [
          'O Limba quer conhecer você. Responda a algumas perguntas sobre sua rotina, onde você sente rigidez e como passa os dias. Com as respostas, montamos um perfil de bem-estar com pontos de atenção, áreas de tensão e um plano de 30 dias feito para o seu corpo.',
          'Você vê como está em relação a pessoas parecidas com você, recebe uma previsão de melhora e entende exatamente no que o Limba vai focar.',
        ],
        screen: {
          src: '/images/pt-br/wellness-body-map.png',
          alt: 'Perfil de bem-estar no Limba com um mapa do corpo que mostra a lombar como prioridade',
        },
      },
      {
        id: 'routines',
        title: 'Rotinas diárias personalizadas',
        paragraphs: [
          'Chega de vídeos genéricos de alongamento. O Limba monta rotinas para o seu corpo, com foco no pescoço tenso, na lombar dolorida ou no quadril travado, de acordo com seu perfil e seu progresso.',
          'As rotinas mudam junto com você. O Limba aprende o que funciona e ajusta seu plano com o tempo. São curtas, boas para iniciantes e dá para fazer em qualquer lugar.',
        ],
        screen: {
          src: '/images/pt-br/todays-routine.png',
          alt: 'Rotina de hoje no Limba com a lista de alongamentos',
        },
      },
      {
        id: 'journeys',
        title: 'Jornadas',
        paragraphs: [
          'Quando algo incomoda há um tempo, escolha uma Jornada: Joelhos de Aço, Costas Novas em Folha, Quadril de Manteiga, ou crie a sua. Diga ao Limba o que você quer trabalhar e receba um caminho diário curto, feito para você.',
          'Faça uma rotina curta por dia, acompanhe seu avanço pelo mapa e ganhe um selo ao terminar. As Jornadas andam junto com a rotina diária, e as duas mantêm sua sequência.',
        ],
        screen: {
          src: '/images/pt-br/journey.png',
          alt: 'Mapa da Jornada Joelhos de Aço no Limba, com 47% concluído',
        },
      },
      {
        id: 'ask-limba',
        title: 'Pergunte ao Limba',
        paragraphs: [
          'Está com uma dor ou um incômodo específico? Pergunte ao Limba. Conte como você se sente e receba alongamentos para aliviar a rigidez agora, ou tire dúvidas sobre o seu progresso.',
          'É como ter um especialista em mobilidade no bolso, disponível 24 horas por dia, para orientar você quando o corpo reclama.',
        ],
        screen: {
          src: '/images/pt-br/ask-limba.png',
          alt: 'Conversa no Pergunte ao Limba sobre nuca e ombros tensos',
        },
      },
      {
        id: 'library',
        title: 'Biblioteca de alongamentos',
        paragraphs: [
          'Tem dia que você prefere escolher. Explore os alongamentos por área do corpo: pescoço, ombros, lombar, quadril e outras.',
          'Cada movimento tem uma demonstração clara, para você ver exatamente como fazer. Perfeito para aquela hora em que o ombro está acabando com você.',
        ],
        screen: {
          src: '/images/pt-br/library-stretch.png',
          alt: 'Alongamento Gato–Vaca na biblioteca do Limba, com mapa muscular e instruções',
        },
      },
      {
        id: 'health-apps',
        title: 'Conecta com os apps de saúde que você já usa',
        paragraphs: [
          'O Limba pode ler seus passos, seu sono e sua atividade recente no Apple Health (Saúde), no iOS, ou no Google Health Connect, no Android. Assim, cada rotina leva em conta o quanto você se mexeu hoje.',
          'Cada sessão concluída é registrada como treino de alongamento e conta para a sua atividade do dia.',
        ],
      },
      {
        id: 'progress',
        title: 'Progresso claro, possível e divertido',
        paragraphs: [
          'Sequências, marcos, conquistas e comemorações ajudam você a manter a constância. Assim, o progresso fica claro, possível e gostoso de acompanhar, sem parecer obrigação.',
        ],
      },
    ],
  },
  preview: {
    title: 'O que tem no Limba?',
    previousLabel: 'Mostrar a tela anterior do Limba',
    nextLabel: 'Mostrar a próxima tela do Limba',
    positionLabel: 'Posição no carrossel de telas do app',
    showLabel: (feature) => `Mostrar a tela: ${feature}`,
  },
  appleHealthAlt: 'Funciona com o Apple Health',
  footer: {
    badge: 'Já disponível',
    headline: 'Seu corpo merece mais do que um “depois eu alongo”',
    description:
      'Um cuidado personalizado para o seu corpo, com base na ciência e criado por profissionais de saúde do Imperial College e de Stanford.',
    tagline:
      'Feito com ❤️ por especialistas em saúde do Imperial College London e de Stanford',
    copyright: '© 2025 Limba. Todos os direitos reservados.',
    legalNavLabel: 'Links legais',
    legalLinks: [
      { label: 'Política de Privacidade', href: '/pt-br/privacy-policy' },
      { label: 'Orientações de Saúde e Segurança', href: '/pt-br/health-safety' },
      { label: 'Termos de Uso', href: '/pt-br/terms-of-use' },
    ],
    otherLanguage: { label: 'English', to: 'en' },
  },
}
