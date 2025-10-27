## I - Prerequisites

- next = 15
- node = 22

## II - Install

```sh
pnpm i
```

## III - Set up environment

- Create .env

## IV - Usage

```sh
pnpm dev
```

## V - Dockerize

- admin: docker build -f Dockerfile_admin -t sbh_fe_admin:latest .
- client: docker build -f Dockerfile_client -t sbh_fe_client:latest .
- docker run --name sbh_fe_client -p 3001:3000 sbh_fe_client
- docker run --name sbh_fe_admin -p 3000:3000 sbh_fe_client
