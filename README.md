# Group2_CI-CD

# MoMo Payment Gateway Mock

<p align="center">
  <strong>A Mock Mobile Money Payment Gateway Built with DevOps Practices</strong>
</p>

## 1. Project Overview

The **MoMo Payment Gateway Mock** is a simulated Mobile Money payment gateway designed to demonstrate how digital payment transactions can be processed through a backend application.

The project replicates the basic operations of a Mobile Money payment system, allowing applications to initiate payments, verify transactions, check payment statuses, and receive transaction responses without connecting to a real Mobile Money provider.

The project also focuses on implementing modern DevOps practices through Continuous Integration and Continuous Deployment (CI/CD), containerization with Docker, and orchestration using Kubernetes.

This project is developed for educational purposes and does not process real financial transactions.

## 2. Project Objectives

The main objectives are:

- Develop a mock Mobile Money payment gateway.
- Simulate payment initiation and transaction processing.
- Implement transaction status verification.
- Build RESTful APIs for payment operations.
- Containerize the application using Docker.
- Automate testing and deployment using CI/CD.
- Deploy and manage the application using Kubernetes.
- Apply DevOps principles throughout the development lifecycle.

## 3. Key Features

### Payment Gateway
- Initiate a payment transaction.
- Generate unique transaction references.
- Simulate successful and failed payments.
- Check transaction status.
- Retrieve transaction information.
- Validate incoming payment requests.

### DevOps Features
- Automated application testing.
- Docker image creation.
- Continuous Integration (CI).
- Continuous Deployment (CD).
- Kubernetes deployment and management.
- Application health checks.
- Environment-based configuration.

## 4. Technology Stack

The following technologies are planned for the project:

| Technology | Purpose |
|---|---|
| Python / Django or Flask | Backend development |
| REST API | Communication |
| Docker | Application containerization |
| Kubernetes | Container orchestration |
| Git & GitHub | Version control |
| GitHub Actions | CI/CD automation |
| PostgreSQL | Database |
| Postman | API testing |
| Linux / Ubuntu | Development environment |

*Note: The final technology choices will be confirmed by the team.*

## 5. System Architecture

The proposed architecture follows this workflow:

```text
              Developer
                  |
                  v
             GitHub Repo
                  |
                  v
          GitHub Actions CI/CD
                  |
          +-------+-------+
          |               |
          v               v
      Run Tests      Build Docker
                          |
                          v
                    Docker Image
                          |
                          v
                     Kubernetes
                          |
                          v
                 MoMo Payment API
                          |
                          v
                      Database
```

## 6. Application API Endpoints

The proposed REST API endpoints include:

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/payments/ | Initiate a payment |
| GET | /api/payments/ | List transactions |
| GET | /api/payments/{id}/ | Get transaction details |
| GET | /api/payments/{id}/status/ | Check payment status |
| POST | /api/payments/{id}/simulate/ | Simulate payment result |

### Example Payment Request

```json
{
  "phone_number": "237670000000",
  "amount": 5000,
  "currency": "XAF",
  "description": "Test payment"
}
```

### Example Payment Response

```json
{
  "transaction_id": "MOMO-2026-0001",
  "status": "PENDING",
  "amount": 5000,
  "currency": "XAF",
  "message": "Payment initiated successfully"
}
```

The examples above are illustrative; actual API behavior will depend on the implementation.

## 7. CI/CD Pipeline

The project will implement an automated CI/CD pipeline using GitHub Actions.

### Continuous Integration (CI)

Whenever developers push code or create a pull request:

1. GitHub detects the changes.
2. Dependencies are installed.
3. Automated tests are executed.
4. Code quality checks are performed.
5. The Docker image is built.

### Continuous Deployment (CD)

After successful CI execution:

1. The Docker image is tagged.
2. The image is pushed to a container registry.
3. Kubernetes receives the updated deployment.
4. The application is deployed.
5. Application health is verified.

## 8. Kubernetes Deployment

Kubernetes will be used to manage the application containers.

The project will include the following Kubernetes resources:

- **Deployment:** Manages application replicas.
- **Service:** Exposes the application inside or outside the cluster.
- **ConfigMap:** Stores application configuration.
- **Secret:** Stores sensitive configuration values.
- **Ingress:** Provides external HTTP/HTTPS access (if required).
- **PersistentVolume:** Provides persistent storage (if required).

## 9. Project Structure

The proposed repository structure is:

```text
momo-payment-gateway-mock/
│
├── app/
│   ├── api/
│   ├── payments/
│   ├── models/
│   └── tests/
│
├── docker/
│   └── Dockerfile
│
├── kubernetes/
│   ├── deployment.yaml
│   ├── service.yaml
│   ├── configmap.yaml
│   ├── secret.yaml
│   └── ingress.yaml
│
├── .github/
│   └── workflows/
│       └── ci-cd.yml
│
├── requirements.txt
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## 10. Getting Started

### Prerequisites

Install the following tools:

- Git
- Python
- Docker
- Kubernetes (Minikube or another cluster)
- kubectl
- GitHub account

### Clone the Repository

```bash
git clone https://github.com/USERNAME/momo-payment-gateway-mock.git

cd momo-payment-gateway-mock
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Run the Application

The exact command depends on the backend framework.

For Django:

```bash
python manage.py runserver
```

For Flask:

```bash
flask run
```

### Build Docker Image

```bash
docker build -t momo-payment-gateway .
```

### Run Docker Container

```bash
docker run -p 8000:8000 momo-payment-gateway
```

### Deploy to Kubernetes

```bash
kubectl apply -f kubernetes/
```

Check deployment status:

```bash
kubectl get pods
kubectl get services
kubectl get deployments
```

## 11. Testing

Testing will cover:

- Payment initiation.
- Payment request validation.
- Successful payment simulation.
- Failed payment simulation.
- Transaction status verification.
- API response validation.
- Docker container functionality.
- Kubernetes deployment health.

## 12. Security Considerations

Although this is a mock payment gateway, security best practices will be applied:

- Validate all incoming requests.
- Never store sensitive credentials in GitHub.
- Use environment variables for configuration.
- Protect API endpoints where authentication is required.
- Use Kubernetes Secrets for sensitive deployment values.
- Avoid exposing real financial or personal information.

## 13. Project Roadmap

- [ ] Initialize backend application.
- [ ] Design database models.
- [ ] Implement payment API endpoints.
- [ ] Implement transaction simulation.
- [ ] Write automated tests.
- [ ] Create Dockerfile.
- [ ] Build Docker image.
- [ ] Configure GitHub Actions CI pipeline.
- [ ] Configure Kubernetes manifests.
- [ ] Deploy application to Kubernetes.
- [ ] Integrate automated CD pipeline.
- [ ] Perform final testing and documentation.

## 14. Team Members

| Name | Role | Responsibilities |
|---|---|---|
Member 1
Backend Developer

- Develop the payment API.
- Implement transaction models.
- Create payment simulation logic.
- Write backend tests.
  
  Member 2
  DevOps Engineer
- Create the Dockerfile.
- Configure GitHub Actions.
- Automate tests and Docker builds.
- Configure the container registry.
  
  Member 3
  Kubernetes Engineer
- Configure Minikube or another cluster.
- Create Deployment and Service YAML files.
- Configure ConfigMaps and Secrets.
- Deploy and monitor the application.


*Replace these placeholders with the actual team members and responsibilities.*

## 15. Disclaimer

This project is an educational simulation of a Mobile Money payment gateway.

It is not affiliated with, endorsed by, or connected to MTN Mobile Money or any other real financial service provider.

No real money is transferred or processed.

---

## 16. License

This project is developed for educational and academic purposes.

