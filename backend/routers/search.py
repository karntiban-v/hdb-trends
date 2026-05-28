from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from database import get_db

router = APIRouter()

@router.get('/')
def search_transactions(
    town: str = None, flat_type: str = None,
    year_from: int = 2010, year_to: int = 2024,
    page: int = 1, page_size: int = 20,
    db: Session = Depends(get_db)):
    offset = (page - 1) * page_size
    query = '''
        SELECT month, town, flat_type, storey_range,
               floor_area_sqm, resale_price
        FROM transactions
        WHERE EXTRACT(YEAR FROM month) BETWEEN :year_from AND :year_to
          AND (:town IS NULL OR town = :town)
          AND (:flat_type IS NULL OR flat_type = :flat_type)
        ORDER BY month DESC
        LIMIT :page_size OFFSET :offset
    '''
    rows = db.execute(text(query), {
        'year_from': year_from, 'year_to': year_to,
        'town': town, 'flat_type': flat_type,
        'page_size': page_size, 'offset': offset
    }).fetchall()
    return [dict(r._mapping) for r in rows]
