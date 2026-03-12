{-# LANGUAGE NoRebindableSyntax #-}
{-# OPTIONS_GHC -fno-warn-missing-import-lists #-}
{-# OPTIONS_GHC -w #-}
module PackageInfo_logicforlife (
    name,
    version,
    synopsis,
    copyright,
    homepage,
  ) where

import Data.Version (Version(..))
import Prelude

name :: String
name = "logicforlife"
version :: Version
version = Version [0,1,0,0] []

synopsis :: String
synopsis = "LogicForLife - A Functional Decision Intelligence Platform"
copyright :: String
copyright = ""
homepage :: String
homepage = ""
