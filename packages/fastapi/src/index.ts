import Fastify from 'fastify';
import { greet } from '@krag/package-a'

const fastify = Fastify({
  logger: true
});

fastify.get('/', async (request, reply) => {
  return { hello: greet('World') };
});

const start = async () => {
  try {
    await fastify.listen({ port: 3000 });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
