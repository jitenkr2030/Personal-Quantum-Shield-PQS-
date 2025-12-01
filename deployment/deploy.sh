#!/bin/bash

# Personal Quantum Shield (PQS) Deployment Script
# This script sets up and starts the entire PQS system

set -e

echo "🔐 Personal Quantum Shield (PQS) Deployment"
echo "==========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}=== $1 ===${NC}"
}

# Check prerequisites
check_prerequisites() {
    print_header "Checking Prerequisites"
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    # Check Node.js (for local development)
    if ! command -v node &> /dev/null; then
        print_warning "Node.js not found. Docker deployment will be used."
        USE_DOCKER=true
    else
        print_status "Node.js found: $(node --version)"
        USE_DOCKER=false
    fi
    
    print_status "Prerequisites check completed"
}

# Setup environment files
setup_environment() {
    print_header "Setting Up Environment"
    
    # Backend environment
    if [ ! -f "backend/.env" ]; then
        if [ -f "backend/.env.example" ]; then
            cp backend/.env.example backend/.env
            print_status "Created backend/.env from example"
        else
            print_warning "No backend/.env.example found"
        fi
    else
        print_status "backend/.env already exists"
    fi
    
    # Frontend environment
    if [ ! -f "frontend/.env" ]; then
        if [ -f "frontend/.env.example" ]; then
            cp frontend/.env.example frontend/.env
            print_status "Created frontend/.env from example"
        else
            print_warning "No frontend/.env.example found"
        fi
    else
        print_status "frontend/.env already exists"
    fi
    
    # Create logs directory
    mkdir -p backend/logs
    mkdir -p frontend/dist
    print_status "Created necessary directories"
}

# Build and start with Docker
deploy_with_docker() {
    print_header "Deploying with Docker"
    
    # Build and start services
    print_status "Building and starting PQS services..."
    docker-compose up -d --build
    
    # Wait for services to be ready
    print_status "Waiting for services to be ready..."
    sleep 30
    
    # Check service health
    check_service_health
    
    print_status "Docker deployment completed!"
}

# Deploy locally (development mode)
deploy_locally() {
    print_header "Deploying Locally (Development Mode)"
    
    # Start required services
    print_status "Starting MongoDB and Redis..."
    
    # Check if MongoDB is running
    if ! pgrep mongod > /dev/null; then
        print_warning "MongoDB not running. Please start MongoDB manually."
        print_warning "Or run: mongod --dbpath /path/to/mongo/data"
    else
        print_status "MongoDB is running"
    fi
    
    # Check if Redis is running
    if ! pgrep redis-server > /dev/null; then
        print_warning "Redis not running. Please start Redis manually."
        print_warning "Or run: redis-server"
    else
        print_status "Redis is running"
    fi
    
    # Install dependencies
    print_status "Installing backend dependencies..."
    cd backend
    npm install
    cd ..
    
    print_status "Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
    
    print_status "Starting backend server..."
    cd backend
    npm run dev &
    BACKEND_PID=$!
    cd ..
    
    sleep 10
    
    print_status "Starting frontend development server..."
    cd frontend
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    
    print_status "Local deployment completed!"
    print_status "Backend PID: $BACKEND_PID"
    print_status "Frontend PID: $FRONTEND_PID"
    
    # Save PIDs for cleanup
    echo $BACKEND_PID > .pqs_backend.pid
    echo $FRONTEND_PID > .pqs_frontend.pid
}

# Check service health
check_service_health() {
    print_status "Checking service health..."
    
    # Check MongoDB
    if docker exec pqs-mongodb mongo --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
        print_status "✓ MongoDB is healthy"
    else
        print_error "✗ MongoDB is not responding"
    fi
    
    # Check Redis
    if docker exec pqs-redis redis-cli ping | grep -q PONG; then
        print_status "✓ Redis is healthy"
    else
        print_error "✗ Redis is not responding"
    fi
    
    # Check Backend API
    if curl -f http://localhost:8080/api/v1/health > /dev/null 2>&1; then
        print_status "✓ Backend API is healthy"
    else
        print_warning "Backend API not yet ready (this is normal during startup)"
    fi
    
    # Check Frontend
    if curl -f http://localhost:3000 > /dev/null 2>&1; then
        print_status "✓ Frontend is healthy"
    else
        print_warning "Frontend not yet ready (this is normal during startup)"
    fi
}

# Display access information
show_access_info() {
    print_header "Access Information"
    
    if [ "$USE_DOCKER" = true ]; then
        echo -e "${GREEN}🔐 Personal Quantum Shield (PQS) is now running!${NC}"
        echo ""
        echo "📱 Frontend: http://localhost:3000"
        echo "🔧 Backend API: http://localhost:8080/api/v1"
        echo "📊 Health Check: http://localhost:8080/api/v1/health"
        echo "🗄️ MongoDB: localhost:27017"
        echo "⚡ Redis: localhost:6379"
        echo ""
        echo "🔑 Default Login:"
        echo "   Email: admin@pqs.com"
        echo "   Password: pqs2025!"
        echo ""
        echo "📈 Optional Monitoring (enable with --profile monitoring):"
        echo "   Prometheus: http://localhost:9090"
        echo "   Grafana: http://localhost:3001 (admin/pqs2025admin)"
    else
        echo -e "${GREEN}🔐 Personal Quantum Shield (PQS) is now running in development mode!${NC}"
        echo ""
        echo "📱 Frontend: http://localhost:3000"
        echo "🔧 Backend: http://localhost:8080"
        echo "📊 Health Check: http://localhost:8080/api/v1/health"
        echo ""
        echo "🔑 Default Login:"
        echo "   Email: admin@pqs.com"
        echo "   Password: pqs2025!"
        echo ""
        echo "⚠️  Please ensure MongoDB and Redis are running locally"
    fi
    
    echo ""
    echo "📚 Documentation: See README.md for detailed information"
    echo "🐛 Issues: Report issues on GitHub"
    echo "🔒 Security: Email security@pqs.com for vulnerabilities"
}

# Cleanup function
cleanup() {
    print_header "Cleaning Up"
    
    if [ -f ".pqs_backend.pid" ]; then
        BACKEND_PID=$(cat .pqs_backend.pid)
        if ps -p $BACKEND_PID > /dev/null 2>&1; then
            kill $BACKEND_PID
            print_status "Stopped backend server"
        fi
        rm -f .pqs_backend.pid
    fi
    
    if [ -f ".pqs_frontend.pid" ]; then
        FRONTEND_PID=$(cat .pqs_frontend.pid)
        if ps -p $FRONTEND_PID > /dev/null 2>&1; then
            kill $FRONTEND_PID
            print_status "Stopped frontend server"
        fi
        rm -f .pqs_frontend.pid
    fi
}

# Stop function
stop_services() {
    print_header "Stopping PQS Services"
    
    if command -v docker-compose &> /dev/null; then
        docker-compose down
        print_status "Docker containers stopped"
    fi
    
    cleanup
    
    print_status "All services stopped"
}

# Main execution
main() {
    case "${1:-deploy}" in
        "deploy")
            check_prerequisites
            setup_environment
            
            if [ "$USE_DOCKER" = true ]; then
                deploy_with_docker
            else
                deploy_locally
            fi
            
            sleep 5
            show_access_info
            ;;
        "stop")
            stop_services
            ;;
        "status")
            if command -v docker-compose &> /dev/null; then
                docker-compose ps
            fi
            ;;
        "logs")
            if [ "$USE_DOCKER" = true ]; then
                docker-compose logs -f
            else
                print_warning "Logs only available in Docker mode"
            fi
            ;;
        "restart")
            stop_services
            sleep 5
            main deploy
            ;;
        "clean")
            print_header "Cleaning Up All Data"
            docker-compose down -v
            docker system prune -f
            rm -rf backend/logs/* frontend/dist/*
            print_status "Cleanup completed"
            ;;
        *)
            echo "Usage: $0 {deploy|stop|status|logs|restart|clean}"
            echo ""
            echo "Commands:"
            echo "  deploy  - Deploy PQS system (default)"
            echo "  stop    - Stop all services"
            echo "  status  - Show service status"
            echo "  logs    - Show service logs"
            echo "  restart - Restart all services"
            echo "  clean   - Remove all data and containers"
            exit 1
            ;;
    esac
}

# Handle Ctrl+C gracefully
trap cleanup INT

# Run main function
main "$@"