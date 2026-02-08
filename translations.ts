
import { Language } from './types';

export const translations = {
  'pt-BR': {
    login: {
      auth_key: 'Chave de Acesso',
      placeholder: 'INSERIR CHAVE DE ACESSO...',
      button: 'INICIAR SISTEMA',
      decrypting: 'AUTENTICANDO...',
      error: 'ACESSO NEGADO: CREDENCIAIS INVÁLIDAS',
      warning: 'AVISO: O ACESSO NÃO AUTORIZADO É MONITORADO.',
      subtitle: 'Portal de Acesso Seguro v4.0.2',
      enter_key_label: 'CHAVE DE AUTENTICAÇÃO',
      awaiting_activation: 'AGUARDANDO ATIVAÇÃO DO SUPORTE',
      access_expired: 'ACESSO VENCIDO EM'
    },
    dashboard: {
      online: 'CONECTADO',
      decrypt_button: 'INICIAR DESCRIPTOGRAFIA',
      button_cooldown: 'RESFRIAMENTO DO SISTEMA',
      scanning: 'RASTREANDO VULNERABILIDADES...',
      nodes_detected: 'ALVOS POTENCIAIS DETECTADOS',
      partition: 'SETOR_DE_DADOS_',
      target_id: 'ID_ALVO',
      targeting: 'ANALISANDO...',
      date: 'ATUALIZADO',
      rtp: 'RTP',
      url: 'LINK DE ACESSO',
      decrypted: 'ACESSO LIBERADO',
      scan: 'SCAN...',
      header_title_suffix: 'SYSTEM',
      logout_alt: 'Desconectar',
      expiration: 'VENCIMENTO'
    },
    modal: {
      title: 'CONFIRMAÇÃO DE ACESSO',
      body_1: 'Você está prestes a descriptografar um alvo de alta probabilidade.',
      body_2: 'Esta operação iniciará um protocolo de segurança de 3 horas.',
      cooldown_label: 'BLOQUEIO DE SEGURANÇA: 3 HORAS',
      cancel: 'ABORTAR',
      confirm: 'EXECUTAR'
    }
  },
  'en-US': {
    login: {
      auth_key: 'Access Key',
      placeholder: 'ENTER ACCESS KEY...',
      button: 'INITIALIZE SYSTEM',
      decrypting: 'AUTHENTICATING...',
      error: 'ACCESS DENIED: INVALID CREDENTIALS',
      warning: 'WARNING: UNAUTHORIZED ACCESS IS MONITORED.',
      subtitle: 'Secure Access Portal v4.0.2',
      enter_key_label: 'AUTHENTICATION KEY',
      awaiting_activation: 'AWAITING SUPPORT ACTIVATION',
      access_expired: 'ACCESS EXPIRED ON'
    },
    dashboard: {
      online: 'CONNECTED',
      decrypt_button: 'INITIATE DECRYPTION',
      button_cooldown: 'SYSTEM COOLDOWN',
      scanning: 'TRACKING VULNERABILITIES...',
      nodes_detected: 'POTENTIAL TARGETS DETECTED',
      partition: 'DATA_SECTOR_',
      target_id: 'TARGET_ID',
      targeting: 'ANALYZING...',
      date: 'UPDATED',
      rtp: 'RTP',
      url: 'ACCESS LINK',
      decrypted: 'ACCESS GRANTED',
      scan: 'SCAN...',
      header_title_suffix: 'SYSTEM',
      logout_alt: 'Disconnect',
      expiration: 'EXPIRATION'
    },
    modal: {
      title: 'ACCESS CONFIRMATION',
      body_1: 'You are about to decrypt a high-probability target.',
      body_2: 'This operation will trigger a 3-hour security protocol.',
      cooldown_label: 'SECURITY LOCK: 3 HOURS',
      cancel: 'ABORT',
      confirm: 'EXECUTE'
    }
  }
};

export type TranslationMap = typeof translations['pt-BR'];