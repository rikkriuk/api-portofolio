SELECT 'CREATE DATABASE api_portofolio'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'api_portofolio')\gexec
