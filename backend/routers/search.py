# backend/routers/search.py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from database import get_db

router = APIRouter()


@router.get('/blocks')
def get_blocks(town: str, db: Session = Depends(get_db)):
    """
    Returns distinct block numbers for a given town,
    used to populate the cascading block dropdown in the frontend.
    """
    query = '''
        SELECT DISTINCT block
        FROM transactions
        WHERE town = :town
          AND block IS NOT NULL
        ORDER BY block
    '''
    rows = db.execute(text(query), {'town': town}).fetchall()
    return [r.block for r in rows]


@router.get('/')
def search_transactions(
    town: str = None,
    flat_type: str = None,
    block: str = None,
    year_from: int = 2010,
    year_to: int = 2024,
    page: int = 1,
    page_size: int = 20,
    db: Session = Depends(get_db)
):
    offset = (page - 1) * page_size

    # Count query for total pages
    count_query = '''
        SELECT COUNT(*) AS total
        FROM transactions
        WHERE EXTRACT(YEAR FROM month) BETWEEN :year_from AND :year_to
          AND (:town     IS NULL OR town      = :town)
          AND (:flat_type IS NULL OR flat_type = :flat_type)
          AND (:block    IS NULL OR block     = :block)
    '''
    total = db.execute(text(count_query), {
        'year_from': year_from, 'year_to': year_to,
        'town': town, 'flat_type': flat_type, 'block': block
    }).fetchone().total

    # Data query
    data_query = '''
        SELECT month, town, flat_type, block, street_name,
               storey_range, floor_area_sqm, resale_price
        FROM transactions
        WHERE EXTRACT(YEAR FROM month) BETWEEN :year_from AND :year_to
          AND (:town      IS NULL OR town      = :town)
          AND (:flat_type IS NULL OR flat_type = :flat_type)
          AND (:block     IS NULL OR block     = :block)
        ORDER BY month DESC
        LIMIT :page_size OFFSET :offset
    '''
    rows = db.execute(text(data_query), {
        'year_from': year_from, 'year_to': year_to,
        'town': town, 'flat_type': flat_type, 'block': block,
        'page_size': page_size, 'offset': offset
    }).fetchall()

    return {
        'total': total,
        'page': page,
        'page_size': page_size,
        'total_pages': -(-total // page_size),  # ceiling division
        'results': [dict(r._mapping) for r in rows]
    }