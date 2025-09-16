#!/bin/bash

# Script de démarrage rapide pour l'application E-Commerce
# Usage: ./start.sh [dev|prod]

set -e

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonction pour afficher les messages
print_message() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Vérifier si Docker est installé
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker n'est pas installé. Veuillez l'installer d'abord."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose n'est pas installé. Veuillez l'installer d'abord."
        exit 1
    fi
    
    print_success "Docker et Docker Compose sont installés"
}

# Fonction pour démarrer en mode développement
start_dev() {
    print_message "Démarrage en mode développement..."
    
    # Arrêter les conteneurs existants
    docker-compose -f docker-compose.dev.yml down 2>/dev/null || true
    
    # Construire et démarrer les services
    docker-compose -f docker-compose.dev.yml up -d --build
    
    print_success "Services démarrés en mode développement"
    print_message "Frontend: http://localhost:5175"
    print_message "Backend: http://localhost:5000"
    print_message "MongoDB: mongodb://localhost:27017"
    
    # Attendre que les services soient prêts
    print_message "Attente du démarrage des services..."
    sleep 10
    
    # Vérifier l'état des services
    docker-compose -f docker-compose.dev.yml ps
    
    print_message "Pour voir les logs: docker-compose -f docker-compose.dev.yml logs -f"
}

# Fonction pour démarrer en mode production
start_prod() {
    print_message "Démarrage en mode production..."
    
    # Arrêter les conteneurs existants
    docker-compose down 2>/dev/null || true
    
    # Construire et démarrer les services
    docker-compose up -d --build
    
    print_success "Services démarrés en mode production"
    print_message "Frontend: http://localhost:3000"
    print_message "Backend: http://localhost:5000"
    print_message "MongoDB: mongodb://localhost:27017"
    
    # Attendre que les services soient prêts
    print_message "Attente du démarrage des services..."
    sleep 15
    
    # Vérifier l'état des services
    docker-compose ps
    
    print_message "Pour voir les logs: docker-compose logs -f"
}

# Fonction pour arrêter tous les services
stop_services() {
    print_message "Arrêt de tous les services..."
    
    docker-compose down 2>/dev/null || true
    docker-compose -f docker-compose.dev.yml down 2>/dev/null || true
    
    print_success "Tous les services ont été arrêtés"
}

# Fonction pour nettoyer
cleanup() {
    print_warning "Nettoyage complet (suppression des volumes)..."
    read -p "Êtes-vous sûr ? Cela supprimera toutes les données (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        docker-compose down -v 2>/dev/null || true
        docker-compose -f docker-compose.dev.yml down -v 2>/dev/null || true
        docker system prune -f
        print_success "Nettoyage terminé"
    else
        print_message "Nettoyage annulé"
    fi
}

# Fonction d'aide
show_help() {
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  dev      Démarrer en mode développement"
    echo "  prod     Démarrer en mode production"
    echo "  stop     Arrêter tous les services"
    echo "  clean    Nettoyer tous les conteneurs et volumes"
    echo "  help     Afficher cette aide"
    echo ""
    echo "Exemples:"
    echo "  $0 dev     # Démarrer en développement"
    echo "  $0 prod    # Démarrer en production"
    echo "  $0 stop    # Arrêter les services"
}

# Script principal
main() {
    print_message "🚀 Script de démarrage E-Commerce Application"
    
    # Vérifier Docker
    check_docker
    
    # Traiter les arguments
    case "${1:-help}" in
        "dev")
            start_dev
            ;;
        "prod")
            start_prod
            ;;
        "stop")
            stop_services
            ;;
        "clean")
            cleanup
            ;;
        "help"|*)
            show_help
            ;;
    esac
}

# Exécuter le script principal
main "$@"
