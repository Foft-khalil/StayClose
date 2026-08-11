# Provisioning avec Terraform

Ce dossier provisionne l'infrastructure cloud (AWS) du projet via Terraform.

Pour rester gratuit et autonome (pas de compte AWS partagé par l'équipe, pas
de carte bancaire), l'infra n'est pas créée sur un vrai compte AWS mais sur
**[LocalStack](https://www.localstack.cloud/)**, qui simule les API AWS en
local via Docker. Terraform utilisé est le vrai outil, sans modification :
seule l'URL de destination du provider AWS change (`localhost:4566` au lieu
de `amazonaws.com`).

**Limite à connaître** : c'est une simulation locale, pas un vrai déploiement
en production. Une mise en prod réelle nécessiterait un compte AWS partagé
par l'équipe.

## Ressource provisionnée

- Un bucket S3 (`keepintouch-exports`) avec versioning activé, destiné au
  stockage des exports/pièces jointes de l'application.

## Prérequis

- [Terraform](https://developer.hashicorp.com/terraform/install) >= 1.5
- Docker Desktop
- Un compte gratuit sur [app.localstack.cloud](https://app.localstack.cloud)
  (aucune carte bancaire requise) pour récupérer un `LOCALSTACK_AUTH_TOKEN`
  personnel — LocalStack l'exige au démarrage même en usage 100% gratuit.

## Démarrer LocalStack

```bash
docker run -d --name localstack -p 4566:4566 \
  -e LOCALSTACK_AUTH_TOKEN=<votre-token> \
  -e SERVICES=s3,iam,sts \
  localstack/localstack
```

Vérifier que ça tourne :

```bash
curl http://localhost:4566/_localstack/health
```

`s3`, `iam` et `sts` doivent apparaître en `"available"`.

## Utiliser Terraform

Depuis ce dossier (`terraform/`) :

```bash
terraform init    # installe le provider AWS (une seule fois)
terraform plan    # apercu des ressources a creer/modifier/detruire
terraform apply   # cree reellement les ressources dans LocalStack
```

Vérifier que le bucket existe bien côté LocalStack :

```bash
curl "http://localhost:4566/keepintouch-exports/?list-type=2"
```

Pour tout supprimer :

```bash
terraform destroy
```

## Arrêter LocalStack

```bash
docker stop localstack && docker rm localstack
```
