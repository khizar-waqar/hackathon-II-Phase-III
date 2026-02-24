from sqlmodel import Session, select
from typing import Optional, List
from datetime import datetime
from ..models.conversation import Conversation, ConversationCreate, ConversationResponse
from ..utils.logger import logger


class ConversationService:
    """Service for managing conversations"""

    @staticmethod
    def create_conversation_session(database_session: Session, user_id: str) -> Conversation:
        """Create a new conversation for a user"""
        conversation_entity = Conversation(user_id=user_id)
        database_session.add(conversation_entity)
        database_session.commit()
        database_session.refresh(conversation_entity)
        logger.info(f"Created conversation: id={conversation_entity.id}, user_id={user_id}")
        return conversation_entity

    @staticmethod
    def fetch_conversation_by_id(database_session: Session, conversation_id: str, user_id: str) -> Optional[Conversation]:
        """Get a conversation by ID, ensuring it belongs to the user"""
        query_statement = select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == user_id
        )
        conversation_entity = database_session.exec(query_statement).first()
        return conversation_entity

    @staticmethod
    def fetch_user_conversations(database_session: Session, user_id: str, skip: int = 0, limit: int = 20) -> List[Conversation]:
        """Get all conversations for a user"""
        query_statement = select(Conversation).where(
            Conversation.user_id == user_id
        ).order_by(Conversation.updated_at.desc()).offset(skip).limit(limit)
        conversation_collection = database_session.exec(query_statement).all()
        return list(conversation_collection)

    @staticmethod
    def update_conversation_timestamp(database_session: Session, conversation_id: str) -> None:
        """Update the updated_at timestamp for a conversation"""
        query_statement = select(Conversation).where(Conversation.id == conversation_id)
        conversation_entity = database_session.exec(query_statement).first()
        if conversation_entity:
            conversation_entity.updated_at = datetime.utcnow()
            database_session.add(conversation_entity)
            database_session.commit()
