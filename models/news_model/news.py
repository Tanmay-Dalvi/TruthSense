"""
OPTIMIZED Fast Selenium-Based Fake News Detector
Speed improvements:
- Parallel scraping
- Reduced delays
- Headless mode optimizations
- Smart caching

Installation:
pip install selenium webdriver-manager beautifulsoup4
"""

import re
import time
from collections import Counter
import string
from bs4 import BeautifulSoup
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from webdriver_manager.chrome import ChromeDriverManager
import random
from concurrent.futures import ThreadPoolExecutor, as_completed
import requests

class FastSeleniumNewsDetector:

    def __init__(self, use_parallel=True):
        print("\n" + "="*75)
        print("✅ FAST SELENIUM NEWS DETECTOR")
        print("="*75)
        print("Initializing browser...", end='')
        
        self.use_parallel = use_parallel
        
        # Setup Chrome options (OPTIMIZED)
        chrome_options = Options()
        chrome_options.add_argument('--headless=new')  # New headless mode (faster)
        chrome_options.add_argument('--no-sandbox')
        chrome_options.add_argument('--disable-dev-shm-usage')
        chrome_options.add_argument('--disable-gpu')  # Faster rendering
        chrome_options.add_argument('--disable-extensions')
        chrome_options.add_argument('--disable-images')  # Don't load images (HUGE speed boost)
        chrome_options.add_argument('--disable-css')  # Skip CSS loading
        chrome_options.add_argument('--blink-settings=imagesEnabled=false')
        chrome_options.add_argument('--disable-blink-features=AutomationControlled')
        chrome_options.add_experimental_option("excludeSwitches", ["enable-automation"])
        chrome_options.add_experimental_option('useAutomationExtension', False)
        
        # Page load strategy (faster)
        chrome_options.page_load_strategy = 'eager'  # Don't wait for everything
        
        # Random user agent
        user_agents = [
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        ]
        chrome_options.add_argument(f'user-agent={random.choice(user_agents)}')
        
        # Initialize driver
        self.driver = webdriver.Chrome(
            service=Service(ChromeDriverManager().install()),
            options=chrome_options
        )
        
        # Set page load timeout (don't wait forever)
        self.driver.set_page_load_timeout(10)
        
        # Anti-detection script
        self.driver.execute_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined})")
        
        # For parallel scraping (use requests for article content)
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': random.choice(user_agents)
        })
        
        print(" ✓")

        # Trusted sources
        self.sources = [
            {'name': 'The Hindu', 'domain': 'thehindu.com'},
            {'name': 'Times of India', 'domain': 'timesofindia.indiatimes.com'},
            {'name': 'Indian Express', 'domain': 'indianexpress.com'},
            {'name': 'NDTV', 'domain': 'ndtv.com'},
            {'name': 'Hindustan Times', 'domain': 'hindustantimes.com'},
        ]

        print(f"Parallel scraping: {'Enabled ⚡' if use_parallel else 'Disabled'}")
        print("="*75 + "\n")

    def extract_keywords(self, text, top_n=8):
        """Extract keywords"""
        text = text.lower()
        text = text.translate(str.maketrans('', '', string.punctuation))

        stop_words = {
            'the', 'is', 'at', 'which', 'on', 'a', 'an', 'as', 'are', 'was', 'were',
            'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
            'of', 'to', 'for', 'with', 'from', 'in', 'and', 'or', 'but', 'by', 'his',
            'her', 'their', 'this', 'that', 'said', 'says', 'asks', 'during', 'role'
        }

        words = [w for w in text.split() if w not in stop_words and len(w) > 3]
        freq = Counter(words)
        return [w for w, _ in freq.most_common(top_n)]

    def search_duckduckgo_selenium(self, query):
        """Search DuckDuckGo using Selenium (OPTIMIZED)"""
        print(f"\n🔍 Searching: '{query}'")

        try:
            # Navigate to DuckDuckGo
            url = f"https://html.duckduckgo.com/html/?q={query}"
            self.driver.get(url)
            
            # Minimal delay (page loads faster with optimizations)
            time.sleep(1.5)  # Reduced from 2-4 to 1.5
            
            # Get page source
            html = self.driver.page_source
            soup = BeautifulSoup(html, 'html.parser')

            articles = []

            # Parse results
            results = soup.find_all('div', class_='result')

            for result in results:
                link = result.find('a', class_='result__a')
                if not link:
                    continue

                url = link.get('href', '')
                title = link.get_text().strip()

                # Extract actual URL
                if 'uddg=' in url:
                    import urllib.parse
                    try:
                        url = urllib.parse.unquote(url.split('uddg=')[1].split('&')[0])
                    except:
                        continue

                if url.startswith('//'):
                    url = 'https:' + url

                snippet = ""
                snippet_div = result.find('a', class_='result__snippet')
                if snippet_div:
                    snippet = snippet_div.get_text().strip()

                # Check trusted source
                source_name = None
                for src in self.sources:
                    if src['domain'] in url:
                        source_name = src['name']
                        break

                if source_name and url and title:
                    articles.append({
                        'url': url,
                        'title': title,
                        'snippet': snippet,
                        'source': source_name
                    })

            print(f"   ✓ Found {len(articles)} results")
            return articles

        except Exception as e:
            print(f"   ❌ Error: {str(e)}")
            return []

    def search_multiple_queries(self, input_text):
        """Try multiple search strategies (OPTIMIZED)"""
        
        keywords = self.extract_keywords(input_text, 10)
        caps = re.findall(r'\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b', input_text)

        print(f"\n   Keywords: {', '.join(keywords[:8])}")
        print(f"   Entities: {', '.join(caps[:5]) if caps else 'None'}")

        all_articles = []

        # Strategy 1: Full text
        words = input_text.split()
        if len(words) <= 20:
            query1 = input_text[:100]
        else:
            query1 = ' '.join(words[:15])

        print(f"\n🔎 Query 1: {query1[:60]}...")
        results = self.search_duckduckgo_selenium(query1)
        all_articles.extend(results)

        # Strategy 2: Only if really needed
        if len(all_articles) < 2:  # Reduced threshold
            query2 = ' '.join(keywords[:6])
            print(f"\n🔎 Query 2: {query2}")
            results = self.search_duckduckgo_selenium(query2)
            all_articles.extend(results)

        # Remove duplicates
        seen = set()
        unique = []
        for art in all_articles:
            if art['url'] not in seen:
                seen.add(art['url'])
                unique.append(art)

        return unique

    def scrape_article_fast(self, url):
        """Scrape article using requests (MUCH FASTER than Selenium)"""
        try:
            resp = self.session.get(url, timeout=8)  # Reduced timeout

            if resp.status_code != 200:
                return None

            soup = BeautifulSoup(resp.text, 'html.parser')

            # Remove junk
            for tag in soup(['script', 'style', 'nav', 'footer', 'aside', 'iframe']):
                tag.decompose()

            # Get title
            title = ""
            h1 = soup.find('h1')
            if h1:
                title = h1.get_text().strip()

            # Get content
            content = ""

            article = soup.find('article')
            if article:
                paras = article.find_all('p')
                content = ' '.join([p.get_text().strip() for p in paras if len(p.get_text().strip()) > 25])

            if len(content) < 200:
                for class_name in ['article-content', 'story-content', 'content-body', 'post-content']:
                    div = soup.find('div', class_=re.compile(class_name, re.I))
                    if div:
                        paras = div.find_all('p')
                        content = ' '.join([p.get_text().strip() for p in paras if len(p.get_text().strip()) > 25])
                        if len(content) >= 200:
                            break

            if len(content) < 200:
                all_paras = soup.find_all('p')
                content = ' '.join([p.get_text().strip() for p in all_paras[:25] if len(p.get_text().strip()) > 25])

            content = ' '.join(content.split())

            if len(content) < 150:
                return None

            return {
                'title': title if title else 'Untitled',
                'content': content,
                'url': url,
                'words': len(content.split())
            }

        except Exception as e:
            return None

    def scrape_single_article(self, article_info):
        """Helper for parallel scraping"""
        url = article_info['url']
        source = article_info['source']
        title = article_info['title']
        
        content = self.scrape_article_fast(url)
        
        if content:
            return {
                'success': True,
                'content': content,
                'source': source,
                'original_title': title
            }
        else:
            return {'success': False}

    def similarity(self, text1, text2, title2=""):
        """Calculate similarity"""
        is_headline = len(text1.split()) < 20

        k1 = set(self.extract_keywords(text1, 12))
        k2 = set(self.extract_keywords(text2, 12))

        if not k1 or not k2:
            return 0.0

        intersection = len(k1 & k2)
        union = len(k1 | k2)
        keyword_sim = intersection / union if union > 0 else 0.0

        caps1 = set(re.findall(r'\b[A-Z][a-z]+\b', text1))
        caps2 = set(re.findall(r'\b[A-Z][a-z]+\b', text2))

        if caps1 and caps2:
            caps_inter = len(caps1 & caps2)
            caps_union = len(caps1 | caps2)
            entity_sim = caps_inter / caps_union if caps_union > 0 else 0.0
        else:
            entity_sim = 0.0

        title_bonus = 0.0
        if title2:
            title_keywords = set(self.extract_keywords(title2, 8))
            input_keywords = set(self.extract_keywords(text1, 8))
            if title_keywords and input_keywords:
                title_overlap = len(title_keywords & input_keywords) / len(input_keywords) if input_keywords else 0
                if title_overlap > 0.4:
                    title_bonus = 0.3

        if is_headline:
            final = 0.40 * keyword_sim + 0.40 * entity_sim + title_bonus
        else:
            final = 0.50 * keyword_sim + 0.30 * entity_sim + title_bonus

        final = min(final, 1.0)
        return round(final, 3)

    def verify(self, input_text):
        """Main verification (OPTIMIZED)"""
        print("\n" + "="*75)
        print("🔍 VERIFICATION")
        print("="*75)

        print(f"\n📰 Input: {input_text[:100]}...")

        start_time = time.time()

        print("\n🔎 Searching...")
        articles = self.search_multiple_queries(input_text)

        if not articles:
            print("\n❌ No articles found!")
            self.show_results({
                'verdict': 'CANNOT VERIFY ⚠️',
                'confidence': 0,
                'matches': [],
                'analyzed': 0,
                'reason': 'No articles found',
                'time_taken': time.time() - start_time
            })
            return

        print(f"\n✓ Found {len(articles)} articles")

        print(f"\n📄 Analyzing articles...\n")

        matches = []
        analyzed = 0

        # PARALLEL SCRAPING (HUGE SPEED BOOST)
        if self.use_parallel and len(articles) > 1:
            print("⚡ Using parallel scraping...")
            
            with ThreadPoolExecutor(max_workers=5) as executor:
                # Submit all scraping jobs
                future_to_article = {
                    executor.submit(self.scrape_single_article, art): art 
                    for art in articles[:10]
                }
                
                # Process as they complete
                for i, future in enumerate(as_completed(future_to_article), 1):
                    art = future_to_article[future]
                    
                    print(f"[{i}] {art['title'][:55]}...")
                    print(f"    {art['source']}")
                    
                    try:
                        result = future.result()
                        
                        if result['success']:
                            content = result['content']
                            analyzed += 1
                            
                            print(f"    ✓ ({content['words']} words) - ", end='')
                            
                            sim = self.similarity(input_text, content['content'], content['title'])
                            print(f"Match: {sim*100:.1f}%", end='')
                            
                            threshold = 0.20 if len(input_text.split()) < 20 else 0.25
                            
                            if sim >= threshold:
                                print(" ✅")
                                matches.append({
                                    'title': content['title'],
                                    'source': art['source'],
                                    'url': content['url'],
                                    'similarity': sim,
                                    'preview': content['content'][:200]
                                })
                            else:
                                print()
                        else:
                            print("    ✗ Failed to scrape")
                    except Exception as e:
                        print(f"    ✗ Error")
        
        else:
            # Sequential scraping (fallback)
            for i, art in enumerate(articles[:10], 1):
                print(f"[{i}] {art['title'][:55]}...")
                print(f"    {art['source']}")
                print(f"    Scraping...", end='')

                content = self.scrape_article_fast(art['url'])

                if content:
                    analyzed += 1
                    print(f" ✓ ({content['words']} words)")
                    print(f"    Similarity...", end='')

                    sim = self.similarity(input_text, content['content'], content['title'])
                    print(f" {sim*100:.1f}%", end='')

                    threshold = 0.20 if len(input_text.split()) < 20 else 0.25

                    if sim >= threshold:
                        print(" ✅ MATCH")
                        matches.append({
                            'title': content['title'],
                            'source': art['source'],
                            'url': content['url'],
                            'similarity': sim,
                            'preview': content['content'][:200]
                        })
                    else:
                        print()
                else:
                    print(" ✗")
                
                time.sleep(0.5)  # Small delay

        print(f"\n📊 Determining verdict...")

        time_taken = time.time() - start_time

        if matches:
            avg = sum(m['similarity'] for m in matches) / len(matches)
            is_short = len(input_text.split()) < 20

            if is_short:
                if len(matches) >= 1 and avg >= 0.20:
                    verdict = 'VERIFIED TRUE ✅'
                    conf = 0.85
                elif len(matches) >= 1:
                    verdict = 'LIKELY TRUE ✅'
                    conf = 0.70
                else:
                    verdict = 'UNCERTAIN ⚠️'
                    conf = 0.5
            else:
                if len(matches) >= 2 and avg >= 0.45:
                    verdict = 'VERIFIED TRUE ✅'
                    conf = 0.9
                elif len(matches) >= 1 and avg >= 0.35:
                    verdict = 'LIKELY TRUE ✅'
                    conf = 0.75
                elif len(matches) >= 1:
                    verdict = 'POSSIBLY TRUE ⚠️'
                    conf = 0.6
                else:
                    verdict = 'UNCERTAIN ⚠️'
                    conf = 0.5

            self.show_results({
                'verdict': verdict,
                'confidence': conf,
                'matches': matches,
                'analyzed': analyzed,
                'avg_sim': avg,
                'time_taken': time_taken
            })
        else:
            self.show_results({
                'verdict': 'LIKELY FALSE ❌',
                'confidence': 0.2,
                'matches': [],
                'analyzed': analyzed,
                'reason': f'No match in {analyzed} articles',
                'time_taken': time_taken
            })

    def show_results(self, r):
        """Display results"""
        print("\n" + "="*75)
        print("📊 RESULTS")
        print("="*75)

        print(f"\n🎯 VERDICT: {r['verdict']}")
        print(f"📈 Confidence: {r['confidence']*100:.0f}%")
        print(f"📚 Analyzed: {r['analyzed']} articles")
        print(f"⏱️  Time: {r['time_taken']:.1f}s")

        if r['matches']:
            print(f"✅ Matches: {len(r['matches'])}")
            if 'avg_sim' in r:
                print(f"📊 Avg Match: {r['avg_sim']*100:.1f}%")

            print("\n" + "-"*75)
            print("MATCHING ARTICLES:")
            print("-"*75)

            for i, m in enumerate(r['matches'], 1):
                print(f"\n{i}. {m['title']}")
                print(f"   {m['source']} - Match: {m['similarity']*100:.1f}%")
                print(f"   {m['url']}")
                print(f"   {m['preview']}...")
        else:
            print(f"\n❌ No matches")
            if 'reason' in r:
                print(f"   {r['reason']}")

        print("\n" + "="*75)

    def run(self):
        """Main loop"""
        try:
            while True:
                print("\n" + "-"*75)
                print("1. Verify News")
                print("2. Exit")
                print("-"*75)

                choice = input("\nChoice: ").strip()

                if choice == '2':
                    print("\n👋 Goodbye!")
                    break

                if choice == '1':
                    print("\n📝 Enter news (press Enter twice):\n")
                    lines = []
                    empty = 0

                    while empty < 1:
                        line = input()
                        if line.strip():
                            lines.append(line)
                            empty = 0
                        else:
                            empty += 1

                    text = ' '.join(lines).strip()

                    if len(text) < 15:
                        print("❌ Too short!")
                        continue

                    self.verify(text)
        finally:
            self.driver.quit()
            print("\n🔒 Browser closed")

if __name__ == "__main__":
    print("\n╔" + "="*73 + "╗")
    print("║" + "⚡ FAST SELENIUM NEWS DETECTOR".center(73) + "║")
    print("║" + "Optimized with Parallel Scraping".center(73) + "║")
    print("╚" + "="*73 + "╝")

    # use_parallel=True for maximum speed (scrapes 5 articles simultaneously)
    # use_parallel=False for sequential scraping (slower but more stable)
    detector = FastSeleniumNewsDetector(use_parallel=True)
    detector.run()