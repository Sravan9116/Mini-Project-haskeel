{-# LANGUAGE OverloadedStrings #-}
{-# LANGUAGE DeriveGeneric #-}

module Main where

import Web.Scotty
import Data.Aeson (object, (.=), FromJSON, Value)
import GHC.Generics
import qualified Data.ByteString.Lazy.Char8 as BL
import Network.HTTP.Types.Status (status200)
import Data.Char (toLower)
import Data.List (isInfixOf)

-- DATA MODEL

data FairInput = FairInput
  { incomes :: [Double]
  , totalExpense :: Double
  } deriving (Show, Generic)

instance FromJSON FairInput

-- MAIN SERVER

main :: IO ()
main = scotty 3000 $ do

    -- GLOBAL OPTIONS HANDLER (FOR PREFLIGHT)
    options (regex ".*") $ do
        setHeader "Access-Control-Allow-Origin" "http://127.0.0.1:5500"
        setHeader "Access-Control-Allow-Headers" "Content-Type"
        setHeader "Access-Control-Allow-Methods" "GET, POST, OPTIONS"
        status status200

    -- TRUTHLENS
    post "/truthlens" $ do
        setHeader "Access-Control-Allow-Origin" "http://127.0.0.1:5500"

        bodyText <- body
        let score = truthScore (BL.unpack bodyText)

        json $ object
          [ "trustScore" .= score
          , "explanation" .= truthExplanation score
          ]

    -- FAIRSPLIT
    post "/fairsplit" $ do
        setHeader "Access-Control-Allow-Origin" "http://127.0.0.1:5500"

        input <- jsonData :: ActionM FairInput
        let result = calculateFairSplit (incomes input) (totalExpense input)

        json result

-- IMPROVED TRUTH LOGIC

truthScore :: String -> Int
truthScore txt =
    let lowerTxt = map toLower txt
        score0 = 100
        score1 = if "forward this" `isInfixOf` lowerTxt then score0 - 30 else score0
        score2 = if "share this" `isInfixOf` lowerTxt then score1 - 20 else score1
        score3 = if "bad luck" `isInfixOf` lowerTxt then score2 - 25 else score2
        score4 = if "wishes" `isInfixOf` lowerTxt then score3 - 15 else score3
        score5 = if "http" `isInfixOf` lowerTxt then score4 - 10 else score4
        score6 = if "free" `isInfixOf` lowerTxt then score5 - 15 else score5
        score7 = if "discount" `isInfixOf` lowerTxt then score6 - 10 else score6
    in max 10 score7


truthExplanation :: Int -> String
truthExplanation score
    | score > 80 =
        "Content appears neutral. No major manipulation indicators detected."
    | score > 60 =
        "Content includes promotional or persuasive language. Verify before trusting."
    | score > 40 =
        "Content contains emotional or viral chain characteristics. Likely manipulative."
    | otherwise =
        "Strong chain-message or scam indicators detected. Highly unreliable."

-- FAIR SPLIT LOGIC

calculateFairSplit :: [Double] -> Double -> Value
calculateFairSplit incs total =
    let totalIncome = sum incs
        proportions = map (/ totalIncome) incs
        contributions = map (* total) proportions
        fairnessIndex =
            if maximum proportions == 0
               then 0
               else minimum proportions / maximum proportions
    in object
        [ "contributions" .= contributions
        , "fairnessIndex" .= fairnessIndex
        , "explanation" .= fairnessExplanation fairnessIndex
        ]

fairnessExplanation :: Double -> String
fairnessExplanation idx
    | idx > 0.8 = "Highly balanced proportional distribution."
    | idx > 0.5 = "Moderately fair distribution."
    | otherwise = "Income inequality causes uneven contribution."