# Script PowerShell de démarrage rapide pour l'application E-Commerce
# Usage: .\start.ps1 [dev|prod|stop|clean|help]

param(
    [Parameter(Position=0)]
    [ValidateSet("dev", "prod", "stop", "clean", "help")]
    [string]$Command = "help"
)

# Fonction pour afficher les messages colorés
function Write-Info {
    param([string]$Message)
    Write-Host "[INFO] $Message" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
}

# Vérifier si Docker est installé
function Test-Docker {
    try {
        $dockerVersion = docker --version 2>$null
        $composeVersion = docker-compose --version 2>$null
        
        if (-not $dockerVersion) {
            Write-Error "Docker n'est pas installé. Veuillez l'installer d'abord."
            exit 1
        }
        
        if (-not $composeVersion) {
            Write-Error "Docker Compose n'est pas installé. Veuillez l'installer d'abord."
            exit 1
        }
        
        Write-Success "Docker et Docker Compose sont installés"
        Write-Info "Docker: $dockerVersion"
        Write-Info "Docker Compose: $composeVersion"
    }
    catch {
        Write-Error "Erreur lors de la vérification de Docker: $_"
        exit 1
    }
}

# Fonction pour démarrer en mode développement
function Start-Development {
    Write-Info "Démarrage en mode développement..."
    
    try {
        # Arrêter les conteneurs existants
        Write-Info "Arrêt des conteneurs existants..."
        docker-compose -f docker-compose.dev.yml down 2>$null
        
        # Construire et démarrer les services
        Write-Info "Construction et démarrage des services..."
        docker-compose -f docker-compose.dev.yml up -d --build
        
        Write-Success "Services démarrés en mode développement"
        Write-Info "Frontend: http://localhost:5175"
        Write-Info "Backend: http://localhost:5000"
        Write-Info "MongoDB: mongodb://localhost:27017"
        Write-Info "Admin: http://localhost:5175/admin (admin@example.com / admin123)"
        
        # Attendre que les services soient prêts
        Write-Info "Attente du démarrage des services..."
        Start-Sleep -Seconds 10
        
        # Vérifier l'état des services
        Write-Info "État des services:"
        docker-compose -f docker-compose.dev.yml ps
        
        Write-Info "Pour voir les logs: docker-compose -f docker-compose.dev.yml logs -f"
        Write-Info "Pour arrêter: .\start.ps1 stop"
    }
    catch {
        Write-Error "Erreur lors du démarrage en développement: $_"
    }
}

# Fonction pour démarrer en mode production
function Start-Production {
    Write-Info "Démarrage en mode production..."
    
    try {
        # Arrêter les conteneurs existants
        Write-Info "Arrêt des conteneurs existants..."
        docker-compose down 2>$null
        
        # Construire et démarrer les services
        Write-Info "Construction et démarrage des services..."
        docker-compose up -d --build
        
        Write-Success "Services démarrés en mode production"
        Write-Info "Frontend: http://localhost:3000"
        Write-Info "Backend: http://localhost:5000"
        Write-Info "MongoDB: mongodb://localhost:27017"
        Write-Info "Admin: http://localhost:3000/admin (admin@example.com / admin123)"
        
        # Attendre que les services soient prêts
        Write-Info "Attente du démarrage des services..."
        Start-Sleep -Seconds 15
        
        # Vérifier l'état des services
        Write-Info "État des services:"
        docker-compose ps
        
        Write-Info "Pour voir les logs: docker-compose logs -f"
        Write-Info "Pour arrêter: .\start.ps1 stop"
    }
    catch {
        Write-Error "Erreur lors du démarrage en production: $_"
    }
}

# Fonction pour arrêter tous les services
function Stop-Services {
    Write-Info "Arrêt de tous les services..."
    
    try {
        docker-compose down 2>$null
        docker-compose -f docker-compose.dev.yml down 2>$null
        
        Write-Success "Tous les services ont été arrêtés"
    }
    catch {
        Write-Error "Erreur lors de l'arrêt des services: $_"
    }
}

# Fonction pour nettoyer
function Clear-All {
    Write-Warning "Nettoyage complet (suppression des volumes)..."
    $confirmation = Read-Host "Êtes-vous sûr ? Cela supprimera toutes les données (y/N)"
    
    if ($confirmation -eq 'y' -or $confirmation -eq 'Y') {
        try {
            Write-Info "Suppression des conteneurs et volumes..."
            docker-compose down -v 2>$null
            docker-compose -f docker-compose.dev.yml down -v 2>$null
            docker system prune -f
            
            Write-Success "Nettoyage terminé"
        }
        catch {
            Write-Error "Erreur lors du nettoyage: $_"
        }
    }
    else {
        Write-Info "Nettoyage annulé"
    }
}

# Fonction d'aide
function Show-Help {
    Write-Host ""
    Write-Host "🚀 Script de démarrage E-Commerce Application" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Usage: .\start.ps1 [COMMAND]" -ForegroundColor White
    Write-Host ""
    Write-Host "Commands:" -ForegroundColor Yellow
    Write-Host "  dev      Démarrer en mode développement" -ForegroundColor White
    Write-Host "  prod     Démarrer en mode production" -ForegroundColor White
    Write-Host "  stop     Arrêter tous les services" -ForegroundColor White
    Write-Host "  clean    Nettoyer tous les conteneurs et volumes" -ForegroundColor White
    Write-Host "  help     Afficher cette aide" -ForegroundColor White
    Write-Host ""
    Write-Host "Exemples:" -ForegroundColor Yellow
    Write-Host "  .\start.ps1 dev     # Démarrer en développement" -ForegroundColor Gray
    Write-Host "  .\start.ps1 prod    # Démarrer en production" -ForegroundColor Gray
    Write-Host "  .\start.ps1 stop    # Arrêter les services" -ForegroundColor Gray
    Write-Host ""
    Write-Host "URLs d'accès après démarrage:" -ForegroundColor Yellow
    Write-Host "  - Application: http://localhost:3000 (prod) ou http://localhost:5175 (dev)" -ForegroundColor Gray
    Write-Host "  - Admin Panel: /admin" -ForegroundColor Gray
    Write-Host "  - API Backend: http://localhost:5000" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Compte admin par défaut:" -ForegroundColor Yellow
    Write-Host "  - Email: admin@example.com" -ForegroundColor Gray
    Write-Host "  - Mot de passe: admin123" -ForegroundColor Gray
    Write-Host ""
}

# Script principal
function Main {
    Write-Host ""
    Write-Host "🚀 Script de démarrage E-Commerce Application" -ForegroundColor Cyan
    Write-Host ""
    
    # Vérifier Docker
    Test-Docker
    
    # Traiter les commandes
    switch ($Command) {
        "dev" {
            Start-Development
        }
        "prod" {
            Start-Production
        }
        "stop" {
            Stop-Services
        }
        "clean" {
            Clear-All
        }
        "help" {
            Show-Help
        }
        default {
            Show-Help
        }
    }
}

# Exécuter le script principal
Main
