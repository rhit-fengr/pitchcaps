"""
PitchCaps ASR WebSocket Service
Runs on localhost:8000 (configurable)
"""

import asyncio
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class ASRService:
    """Placeholder ASR service using faster-whisper"""

    def __init__(self, model: str = "small", compute_type: str = "int8"):
        self.model = model
        self.compute_type = compute_type
        logger.info(
            f"ASR Service initialized: model={model}, compute_type={compute_type}"
        )

    async def start(self, host: str = "127.0.0.1", port: int = 8000):
        """Start WebSocket server"""
        logger.info(f"Starting ASR service on {host}:{port}")


async def main():
    """Main entry point"""
    service = ASRService(model="small", compute_type="int8")
    await service.start()


if __name__ == "__main__":
    asyncio.run(main())
