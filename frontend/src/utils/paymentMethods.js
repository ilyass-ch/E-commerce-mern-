import { 
  CreditCard, 
  Smartphone, 
  Building2, 
  Truck, 
  Wallet,
  Globe,
  Banknote,
  QrCode,
  Shield
} from 'lucide-react';

export const paymentMethods = {
  credit_card: {
    id: 'credit_card',
    name: 'Carte bancaire',
    description: 'Visa, Mastercard, Amex',
    icon: CreditCard,
    color: 'blue',
    processingTime: 'Immédiat',
    fees: 'Aucun frais',
    security: 'Très élevée',
    available: true
  },
  paypal: {
    id: 'paypal',
    name: 'PayPal',
    description: 'Paiement sécurisé',
    icon: Wallet,
    color: 'blue',
    processingTime: 'Immédiat',
    fees: 'Aucun frais',
    security: 'Très élevée',
    available: true
  },
  apple_pay: {
    id: 'apple_pay',
    name: 'Apple Pay',
    description: 'Touch ID / Face ID',
    icon: Smartphone,
    color: 'gray',
    processingTime: 'Immédiat',
    fees: 'Aucun frais',
    security: 'Très élevée',
    available: true
  },
  google_pay: {
    id: 'google_pay',
    name: 'Google Pay',
    description: 'Paiement rapide',
    icon: Globe,
    color: 'green',
    processingTime: 'Immédiat',
    fees: 'Aucun frais',
    security: 'Très élevée',
    available: true
  },
  bank_transfer: {
    id: 'bank_transfer',
    name: 'Virement bancaire',
    description: 'Délai 1-3 jours',
    icon: Building2,
    color: 'blue',
    processingTime: '1-3 jours ouvrés',
    fees: 'Aucun frais',
    security: 'Très élevée',
    available: true
  },
  cash_on_delivery: {
    id: 'cash_on_delivery',
    name: 'Paiement à la livraison',
    description: 'Espèces ou carte',
    icon: Truck,
    color: 'orange',
    processingTime: 'À la livraison',
    fees: '2€ de frais',
    security: 'Élevée',
    available: true
  },
  stripe: {
    id: 'stripe',
    name: 'Stripe',
    description: 'Paiement sécurisé',
    icon: CreditCard,
    color: 'purple',
    processingTime: 'Immédiat',
    fees: 'Aucun frais',
    security: 'Très élevée',
    available: false // Pas encore implémenté
  },
  klarna: {
    id: 'klarna',
    name: 'Klarna',
    description: 'Paiement en plusieurs fois',
    icon: Banknote,
    color: 'pink',
    processingTime: 'Immédiat',
    fees: 'Selon conditions',
    security: 'Élevée',
    available: false // Pas encore implémenté
  },
  crypto: {
    id: 'crypto',
    name: 'Cryptomonnaie',
    description: 'Bitcoin, Ethereum',
    icon: QrCode,
    color: 'yellow',
    processingTime: '10-60 minutes',
    fees: 'Frais réseau',
    security: 'Très élevée',
    available: false // Pas encore implémenté
  }
};

export const getAvailablePaymentMethods = () => {
  return Object.values(paymentMethods).filter(method => method.available);
};

export const getPaymentMethodById = (id) => {
  return paymentMethods[id] || null;
};

export const getPaymentMethodName = (id) => {
  const method = getPaymentMethodById(id);
  return method ? method.name : id;
};

export const getPaymentMethodIcon = (id) => {
  const method = getPaymentMethodById(id);
  return method ? method.icon : Shield;
};

export const getPaymentMethodColor = (id) => {
  const method = getPaymentMethodById(id);
  return method ? method.color : 'gray';
};

export const formatPaymentMethod = (id) => {
  const method = getPaymentMethodById(id);
  if (!method) return { name: id, icon: Shield, color: 'gray' };
  
  return {
    name: method.name,
    icon: method.icon,
    color: method.color,
    description: method.description
  };
};

// Configuration des frais par méthode de paiement
export const paymentFees = {
  credit_card: 0,
  paypal: 0,
  apple_pay: 0,
  google_pay: 0,
  bank_transfer: 0,
  cash_on_delivery: 2.00,
  stripe: 0,
  klarna: 0, // Peut varier selon les conditions
  crypto: 0 // Frais réseau variables
};

export const getPaymentFee = (paymentMethodId) => {
  return paymentFees[paymentMethodId] || 0;
};

// Messages d'information par méthode de paiement
export const paymentMessages = {
  cash_on_delivery: {
    type: 'info',
    title: 'Paiement à la livraison',
    content: [
      'Payez en espèces ou par carte au livreur',
      'Frais supplémentaires de 2€ pour ce service',
      'Préparez l\'appoint si possible',
      'Une pièce d\'identité peut être demandée'
    ]
  },
  bank_transfer: {
    type: 'info',
    title: 'Virement bancaire',
    content: [
      'Les détails bancaires vous seront envoyés par email',
      'La commande sera expédiée après réception du paiement',
      'Délai de traitement : 1-3 jours ouvrés'
    ]
  },
  apple_pay: {
    type: 'success',
    title: 'Paiement mobile sécurisé',
    content: [
      'Votre paiement sera traité de manière sécurisée',
      'Authentification par Touch ID ou Face ID'
    ]
  },
  google_pay: {
    type: 'success',
    title: 'Paiement mobile sécurisé',
    content: [
      'Votre paiement sera traité de manière sécurisée',
      'Authentification par empreinte ou code PIN'
    ]
  }
};

export const getPaymentMessage = (paymentMethodId) => {
  return paymentMessages[paymentMethodId] || null;
};
